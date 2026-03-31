<?php

namespace App\Exports;

use App\Models\Order;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;

class OrdersExport implements FromCollection, WithHeadings, WithMapping, WithEvents
{
    public function __construct(private readonly ?string $from = null, private readonly ?string $to = null)
    {
    }

    public function collection(): Collection
    {
        $query = Order::query()->select([
            'id',
            'table_id',
            'customer_name',
            'phone',
            'channel',
            'section',
            'status',
            'payment_method',
            'subtotal',
            'discount_pct',
            'total',
            'created_at',
        ]);

        if ($this->from) {
            $query->whereDate('created_at', '>=', $this->from);
        }
        if ($this->to) {
            $query->whereDate('created_at', '<=', $this->to);
        }

        return $query->latest()->get();
    }

    public function headings(): array
    {
        return [
            'رقم الطلب',
            'رقم الطاولة',
            'اسم الزبون',
            'الجوال',
            'القناة',
            'القسم',
            'الحالة',
            'طريقة الدفع',
            'المجموع الفرعي',
            'الخصم %',
            'الإجمالي',
            'تاريخ الإنشاء',
        ];
    }

    public function map($order): array
    {
        $status = [
            'new' => 'جديد',
            'preparing' => 'قيد التحضير',
            'ready' => 'جاهز',
            'canceled' => 'ملغى',
            'completed' => 'مكتمل',
        ][$order->status] ?? $order->status;

        $payment = [
            'cash' => 'نقدي',
            'bank' => 'بنكي',
        ][$order->payment_method] ?? ($order->payment_method ?: '-');

        return [
            $order->id,
            $order->table_id,
            $order->customer_name,
            $order->phone,
            $order->channel,
            $order->section,
            $status,
            $payment,
            $order->subtotal,
            $order->discount_pct,
            $order->total,
            $order->created_at,
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                // عرض ورقة العمل من اليمين إلى اليسار ليظهر النص العربي بشكل صحيح
                $event->sheet->getDelegate()->setRightToLeft(true);

                // محاذاة العناوين إلى اليمين وتعريضها
                $event->sheet->getStyle('A1:L1')->applyFromArray([
                    'font' => ['bold' => true],
                    'alignment' => [
                        'horizontal' => Alignment::HORIZONTAL_RIGHT,
                        'vertical' => Alignment::VERTICAL_CENTER,
                    ],
                ]);

                // محاذاة بقية الأعمدة إلى اليمين كذلك
                $lastRow = $event->sheet->getHighestRow();
                $event->sheet->getStyle("A2:L{$lastRow}")->applyFromArray([
                    'alignment' => [
                        'horizontal' => Alignment::HORIZONTAL_RIGHT,
                        'vertical' => Alignment::VERTICAL_CENTER,
                    ],
                ]);
            },
        ];
    }
}
