<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Table;
use App\Http\Controllers\Concerns\LogsActivity;
use App\Events\OrderStatusUpdated;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    use LogsActivity;

    public function index(Request $request)
    {
        $query = Order::with(['items.item.menu', 'table'])
            ->when($request->filled('table_number'), function ($q) use ($request) {
                $num = $request->get('table_number');
                $q->whereHas('table', fn ($t) => $t->where('table_number', 'like', "%{$num}%"));
            })
            ->when($request->filled('date'), function ($q) use ($request) {
                $date = $request->get('date');
                // يوم العمل (03:00 → 02:59) يجب أن يُحسب حسب التوقيت المحلي،
                // ثم يُحوَّل إلى UTC لأن القيم مخزّنة بتوقيت UTC في قاعدة البيانات.
                $tz = 'Asia/Hebron';
                $start = Carbon::parse($date, $tz)->startOfDay()->addHours(3)->utc();
                $end = (clone $start)->addDay();
                $q->where(function ($q) use ($start, $end) {
                    $q->whereBetween('placed_at', [$start, $end])
                        ->orWhereBetween('created_at', [$start, $end]);
                });
            })
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->get('status')))
            ->when($request->filled('section'), function ($q) use ($request) {
                $section = $request->get('section');
                $q->where(function ($q) use ($section) {
                    $q->where('section', $section);
                    // Always include mixed orders so كل من المطبخ والبار يشاهد الطلبات المشتركة.
                    if (in_array($section, ['kitchen', 'bar'])) {
                        $q->orWhere('section', 'mixed');
                    }
                });
            });

        return $query->latest('placed_at')->paginate(50);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'table_id' => 'nullable|exists:tables,id',
            'customer_name' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:30',
            'persons' => 'integer|min:1',
            'channel' => ['required', Rule::in(['dine_in', 'takeaway'])],
            'payment_method' => ['nullable', Rule::in(['cash', 'bank'])],
            'discount_pct' => 'numeric|min:0|max:100',
            'items' => 'required|array|min:1',
            'items.*.item_id' => 'required|exists:items,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric|min:0',
            'items.*.note' => 'nullable|string',
        ]);

        return DB::transaction(function () use ($data) {
            $subtotal = collect($data['items'])->reduce(fn ($carry, $i) => $carry + ($i['price'] * $i['quantity']), 0);
            $discount = $subtotal * (($data['discount_pct'] ?? 0) / 100);
            $total = $subtotal - $discount;

            // determine section based on items' menus
            $menuSections = collect($data['items'])
                ->pluck('item_id')
                ->chunk(50)
                ->flatMap(function ($chunk) {
                    return \App\Models\Item::whereIn('id', $chunk)
                        ->with('menu:id,section')
                        ->get()
                        ->pluck('menu.section');
                })
                ->unique()
                ->values();
            $section = $menuSections->count() === 1 ? $menuSections->first() : 'mixed';

            $order = Order::create([
                'table_id' => $data['table_id'] ?? null,
                'customer_name' => $data['customer_name'] ?? null,
                'phone' => $data['phone'] ?? null,
                'persons' => $data['persons'] ?? 1,
                'channel' => $data['channel'],
                'section' => $section,
                'payment_method' => $data['payment_method'] ?? null,
                'discount_pct' => $data['discount_pct'] ?? 0,
                'subtotal' => $subtotal,
                'total' => $total,
                'status' => 'new',
            ]);

            foreach ($data['items'] as $line) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'item_id' => $line['item_id'],
                    'quantity' => $line['quantity'],
                    'price' => $line['price'],
                    'total' => $line['price'] * $line['quantity'],
                    'note' => $line['note'] ?? null,
                ]);
            }

            if ($data['table_id']) {
                Table::where('id', $data['table_id'])->update(['status' => 'occupied', 'current_order_id' => $order->id]);
            }

            $this->logActivity(request(), 'order.create', Order::class, $order->id, ['table_id' => $order->table_id, 'total' => $order->total]);
            broadcast(new OrderStatusUpdated($order));

            return $order->load('items.item.menu', 'table');
        });
    }

    /**
     * Public endpoint for visitors placing orders with table passcode.
     */
    public function publicStore(Request $request)
    {
        $data = $request->validate([
            'table_number' => 'required|string',
            'passcode' => 'required|string',
            'customer_name' => 'required|string|max:255',
            'phone' => 'required|string|max:30',
            'persons' => 'integer|min:1',
            'channel' => ['required', Rule::in(['dine_in', 'takeaway'])],
            'payment_method' => ['required', Rule::in(['cash', 'bank'])],
            'items' => 'required|array|min:1',
            'items.*.item_id' => 'required|exists:items,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.price' => 'required|numeric|min:0',
            'items.*.note' => 'nullable|string',
        ]);

        $table = Table::where('table_number', $data['table_number'])
            ->where('passcode', $data['passcode'])
            ->first();

        if (! $table) {
            return response()->json(['message' => 'Invalid table or passcode'], 403);
        }

        return DB::transaction(function () use ($data, $table) {
            $subtotal = collect($data['items'])->reduce(fn ($carry, $i) => $carry + ($i['price'] * $i['quantity']), 0);

            // determine section based on items' menus
            $menuSections = collect($data['items'])
                ->pluck('item_id')
                ->chunk(50)
                ->flatMap(function ($chunk) {
                    return \App\Models\Item::whereIn('id', $chunk)
                        ->with('menu:id,section')
                        ->get()
                        ->pluck('menu.section');
                })
                ->unique()
                ->values();
            $section = $menuSections->count() === 1 ? $menuSections->first() : 'mixed';

            $order = Order::create([
                'table_id' => $table->id,
                'customer_name' => $data['customer_name'],
                'phone' => $data['phone'],
                'persons' => $data['persons'] ?? 1,
                'channel' => $data['channel'],
                'section' => $section,
                'payment_method' => $data['payment_method'],
                'discount_pct' => 0,
                'subtotal' => $subtotal,
                'total' => $subtotal,
                'status' => 'new',
            ]);

            foreach ($data['items'] as $line) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'item_id' => $line['item_id'],
                    'quantity' => $line['quantity'],
                    'price' => $line['price'],
                    'total' => $line['price'] * $line['quantity'],
                    'note' => $line['note'] ?? null,
                ]);
            }

            $table->update(['status' => 'occupied', 'current_order_id' => $order->id]);

            $this->logActivity(request(), 'order.create.public', Order::class, $order->id, ['table_id' => $table->id]);
            broadcast(new OrderStatusUpdated($order->load('items.item.menu', 'table')));

            return $order->load('items.item.menu', 'table');
        });
    }

    /**
     * Public endpoint to fetch current order status for a table.
     */
    public function publicStatus(Request $request)
    {
        $data = $request->validate([
            'table_number' => 'required|string',
            'passcode' => 'required|string',
        ]);

        $table = Table::where('table_number', $data['table_number'])
            ->where('passcode', $data['passcode'])
            ->first();

        if (! $table) {
            return response()->json(['message' => 'Invalid table or passcode'], 404);
        }

        $order = $table->currentOrder()->with('items.item')->first()
            ?? Order::where('table_id', $table->id)->latest()->with('items.item')->first();

        if (! $order) {
            return ['status' => 'none'];
        }

        return [
            'order_id' => $order->id,
            'status' => $order->status,
            'total' => $order->total,
            'discount_pct' => $order->discount_pct,
            'payment_method' => $order->payment_method,
            'updated_at' => $order->updated_at,
            'rating' => $order->rating,
            'rating_comment' => $order->rating_comment,
            'items' => $order->items->map(fn ($i) => [
                'name' => $i->item->name ?? '',
                'quantity' => $i->quantity,
                'price' => $i->price,
            ]),
        ];
    }

    /**
     * Public endpoint to rate the latest order for a table after completion.
     */
    public function publicRate(Request $request)
    {
        $data = $request->validate([
            'table_number' => 'required|string',
            'passcode' => 'required|string',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $table = Table::where('table_number', $data['table_number'])
            ->where('passcode', $data['passcode'])
            ->first();

        if (! $table) {
            return response()->json(['message' => 'Invalid table or passcode'], 403);
        }

        $order = Order::where('table_id', $table->id)->latest()->first();
        if (! $order) {
            return response()->json(['message' => 'No order to rate'], 404);
        }
        if ($order->status !== 'completed') {
            return response()->json(['message' => 'Order not completed yet'], 422);
        }
        if ($order->rating) {
            return response()->json(['message' => 'Order already rated'], 409);
        }

        $order->update([
            'rating' => $data['rating'],
            'rating_comment' => $data['comment'] ?? null,
        ]);

        return response()->json(['message' => 'Thanks for your feedback!']);
    }

    public function update(Request $request, Order $order)
    {
        $data = $request->validate([
            'status' => [Rule::in(['new', 'preparing', 'ready', 'canceled', 'completed'])],
            'payment_method' => [Rule::in(['cash', 'bank'])],
            'discount_pct' => 'numeric|min:0|max:100',
        ]);

        // السماح بالإلغاء أو الإكمال للكاشير/المالك فقط (البار/المطبخ لا يستطيعان الإلغاء)
        if (isset($data['status']) && in_array($data['status'], ['canceled', 'completed'], true)) {
            $role = strtolower($request->user()->role ?? '');
            if (! in_array($role, ['cashier', 'owner'], true)) {
                return response()->json(['message' => 'Only cashier/owner can cancel or complete orders'], 403);
            }
        }

        $order->update($data);

        // إذا أُلغي الطلب أو اكتمل، أعد الطاولة إلى متاحة
        if (in_array($order->status, ['canceled', 'completed'], true) && $order->table_id) {
            Table::where('id', $order->table_id)->update(['status' => 'available', 'current_order_id' => null]);
        }

        $fresh = $order->fresh('items.item.menu', 'table');
        $this->logActivity($request, 'order.update', Order::class, $order->id, $data);
        broadcast(new OrderStatusUpdated($fresh));
        return $fresh;
    }

    public function destroy(Order $order)
    {
        $order->delete();
        $this->logActivity(request(), 'order.delete', Order::class, $order->id);
        broadcast(new OrderStatusUpdated($order));
        return response()->noContent();
    }
}
