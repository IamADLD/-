<?php

namespace App\Http\Controllers;

use App\Exports\OrdersExport;
use App\Models\Order;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;

class ReportController extends Controller
{
    public function ordersPdf(Request $request)
    {
        $from = $request->query('from');
        $to = $request->query('to');

        $orders = Order::with('table')
            ->when($from, fn ($q) => $q->whereDate('created_at', '>=', $from))
            ->when($to, fn ($q) => $q->whereDate('created_at', '<=', $to))
            ->latest()
            ->get();

        $pdf = Pdf::loadView('reports.orders', compact('orders', 'from', 'to'));
        return $pdf->download('orders-report.pdf');
    }

    public function ordersExcel(Request $request)
    {
        $from = $request->query('from');
        $to = $request->query('to');

        return Excel::download(new OrdersExport($from, $to), 'orders-report.xlsx');
    }
}
