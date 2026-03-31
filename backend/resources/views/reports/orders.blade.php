<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 12px; color: #111; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #ccc; padding: 6px; text-align: center; }
        th { background: #f5f5f5; }
        h2 { margin: 0; }
    </style>
</head>
<body>
    <h2>تقرير الطلبات</h2>
    @if($from || $to)
        <p>الفترة: {{ $from ?? '—' }} إلى {{ $to ?? '—' }}</p>
    @endif
    <table>
        <thead>
            <tr>
                <th>#</th>
                <th>الطاولة</th>
                <th>العميل</th>
                <th>القسم</th>
                <th>الحالة</th>
                <th>الدفع</th>
                <th>الإجمالي</th>
                <th>تاريخ</th>
            </tr>
        </thead>
        <tbody>
            @foreach($orders as $order)
                <tr>
                    <td>{{ $order->id }}</td>
                    <td>{{ $order->table->table_number ?? 'خارجي' }}</td>
                    <td>{{ $order->customer_name }}</td>
                    <td>{{ $order->section }}</td>
                    <td>{{ $order->status }}</td>
                    <td>{{ $order->payment_method ?? '-' }}</td>
                    <td>{{ $order->total }}</td>
                    <td>{{ $order->created_at }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
