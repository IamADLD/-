<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Http\Controllers\Concerns\LogsActivity;
use Illuminate\Http\Request;

class ItemController extends Controller
{
    use LogsActivity;

    public function store(Request $request)
    {
        $data = $request->validate([
            'menu_id' => 'required|exists:menus,id',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'ingredients' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'image' => 'nullable|image|max:2048',
            'image_path' => 'nullable|string',
            'is_active' => 'boolean',
            'tag' => 'in:dine_in,dine_out',
            'order' => 'integer|min:0',
        ]);

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('items', 'public');
            $data['image_path'] = asset('storage/'.$path);
        }

        $item = Item::create($data);
        $meta = $data;
        unset($meta['image']);
        $this->logActivity($request, 'item.create', Item::class, $item->id, $meta);
        return response()->json($item, 201);
    }

    public function update(Request $request, Item $item)
    {
        $data = $request->validate([
            'menu_id' => 'exists:menus,id',
            'name' => 'string|max:255',
            'description' => 'nullable|string',
            'ingredients' => 'nullable|string',
            'price' => 'numeric|min:0',
            'image' => 'nullable|image|max:2048',
            'image_path' => 'nullable|string',
            'is_active' => 'boolean',
            'tag' => 'in:dine_in,dine_out',
            'order' => 'integer|min:0',
        ]);

        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('items', 'public');
            $data['image_path'] = asset('storage/'.$path);
        }

        $item->update($data);
        $meta = $data;
        unset($meta['image']);
        $this->logActivity($request, 'item.update', Item::class, $item->id, $meta);
        return $item;
    }

    public function destroy(Item $item)
    {
        $item->delete();
        $this->logActivity(request(), 'item.delete', Item::class, $item->id);
        return response()->noContent();
    }
}
