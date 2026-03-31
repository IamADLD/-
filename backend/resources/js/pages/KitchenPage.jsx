import React from 'react';
import dayjs from 'dayjs';
import { useOrders, useUpdateOrder } from '../api/hooks';
import { useAuthStore } from '../state/useAuthStore';
import { Link } from 'react-router-dom';
import { useOrderAlerts } from '../hooks/useOrderAlerts';

// لوحة المطبخ/البار/الضيافة مع تحديث دوري
export default function KitchenPage({ title = 'المطبخ', section = 'kitchen' }) {
    const { user } = useAuthStore();
    const orders = useOrders(
        section === 'service' ? {} : { section },
        {
            refetchInterval: 4000,
            refetchOnWindowFocus: true,
        },
    );
    const updateOrder = useUpdateOrder();
    useOrderAlerts(section === 'service' ? null : section);

    const filtered = (orders.data?.data ?? []).filter((o) => {
        if (['completed', 'canceled'].includes(o.status)) return false;
        if (section === 'kitchen') return o.section === 'kitchen' || o.section === 'mixed';
        if (section === 'bar') return o.section === 'bar' || o.section === 'mixed';
        if (section === 'shisha') return o.section === 'shisha' || o.section === 'mixed';
        // الضيافة ترى كل الطلبات
        return true;
    });

    const laneLabels = {
        new: 'الطلبات المطلوبة',
        preparing: 'قيد التنفيذ',
        ready: 'جاهز للتسليم',
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <h2 className="text-xl font-semibold text-white">{title}</h2>
                <div className="flex items-center gap-3">
                    <Link
                        to="/"
                        className="rounded-full border border-[#D4AF37] px-3 py-1 text-xs text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black"
                    >
                        فتح شاشة الزائر
                    </Link>
                    <span className="rounded-full border border-[#D4AF37]/50 px-3 py-1 text-xs text-[#D4AF37]">
                        {filtered.length} طلبات نشطة
                    </span>
                </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {['new', 'preparing', 'ready'].map((state) => (
                    <div key={state} className="rounded-2xl border border-zinc-800/70 bg-zinc-900/60 p-4">
                        <div className="mb-3 flex items-center justify-between">
                            <p className="font-semibold text-[#D4AF37]">{laneLabels[state]}</p>
                            <span className="text-xs text-zinc-500">
                                {filtered.filter((o) => o.status === state).length} طلب
                            </span>
                        </div>
                        <div className="space-y-3">
                            {filtered
                                .filter((o) => o.status === state)
                                .map((o) => (
                                    <OrderCard key={o.id} order={o} onUpdate={updateOrder.mutate} role={user?.role} />
                                ))}
                            {filtered.filter((o) => o.status === state).length === 0 && (
                                <p className="text-sm text-zinc-500">لا يوجد طلبات حالياً</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function OrderCard({ order, onUpdate, role }) {
    const itemsForSection = order.items.filter((line) => {
        const itemSection = line.item?.menu?.section;
        if (role === 'service') return true; // الضيافة ترى الكل
        if (role === 'kitchen') return itemSection === 'kitchen' || itemSection === 'mixed' || order.section === 'mixed';
        if (role === 'bar') return itemSection === 'bar' || itemSection === 'mixed' || order.section === 'mixed';
        if (role === 'shisha') return itemSection === 'shisha' || itemSection === 'mixed' || order.section === 'mixed';
        // الكاشير/المالك يرون الكل
        return true;
    });
    const totalItems = itemsForSection.reduce((sum, l) => sum + l.quantity, 0);
    const canCancel = ['cashier', 'owner'].includes(role);
    const canProgress = role !== 'service';
    return (
        <div className="rounded-xl border border-zinc-800/80 bg-black/50 p-3 text-sm text-zinc-200">
            <div className="flex items-center justify-between">
                <div>
                    <p className="font-semibold text-white">
                        طاولة {order.table?.table_number ?? '-'} — #{order.id}
                    </p>
                    <p className="text-xs text-zinc-400">
                        {totalItems} صنف · {dayjs(order.placed_at ?? order.created_at).format('HH:mm')}
                    </p>
                </div>
                <span className="text-xs text-[#D4AF37]">{order.section}</span>
            </div>
            <div className="mt-2 space-y-1 text-xs text-white">
                {itemsForSection.map((line) => (
                    <div key={line.id} className="flex justify-between gap-2">
                        <span>
                            {line.quantity} × {line.item.name}
                            {line.note ? ` — ${line.note}` : ''}
                        </span>
                        <span className="text-zinc-400">{line.item.tag}</span>
                    </div>
                ))}
                {itemsForSection.length === 0 && <p className="text-zinc-500">لا توجد أصناف لهذا القسم في الطلب.</p>}
            </div>
            <div className="mt-3 flex gap-2 text-xs">
                {canProgress && order.status !== 'preparing' && (
                    <button
                        className="rounded-full bg-[#D4AF37] px-3 py-1 font-semibold text-black"
                        onClick={() => onUpdate({ id: order.id, status: 'preparing' })}
                    >
                        بدء
                    </button>
                )}
                {canProgress && order.status !== 'ready' && (
                    <button
                        className="rounded-full border border-emerald-500 px-3 py-1 text-emerald-300"
                        onClick={() => onUpdate({ id: order.id, status: 'ready' })}
                    >
                        جاهز
                    </button>
                )}
                {canCancel && (
                    <button
                        className="rounded-full border border-red-600 px-3 py-1 text-red-400"
                        onClick={() => onUpdate({ id: order.id, status: 'canceled' })}
                    >
                        إلغاء
                    </button>
                )}
            </div>
        </div>
    );
}
