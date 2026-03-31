import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    useActivities,
    useDeleteEmployee,
    useDeleteItem,
    useDeleteMenu,
    useDeleteOrder,
    useDeletePurchase,
    useDeleteTable,
    useEmployees,
    useMenus,
    useOrders,
    usePurchases,
    useTables,
    useUpsertEmployee,
    useUpsertItem,
    useUpsertMenu,
    useUpdateOrder,
    useUpsertPurchase,
    useUpsertTable,
} from '../api/hooks';
import api from '../api/client';
import dayjs from 'dayjs';
import { useAuthStore } from '../state/useAuthStore';
import { useOrderAlerts } from '../hooks/useOrderAlerts';
import { useToast } from '../components/ToastProvider';

const inputClass =
    'rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white focus:border-[#D4AF37] focus:outline-none placeholder:text-zinc-500';
const btnGoldClass =
    'rounded-lg bg-[#D4AF37] px-4 py-2 font-semibold text-black transition hover:-translate-y-0.5 disabled:opacity-60';
const btnGhostClass = 'rounded-lg border border-zinc-700 px-3 py-1 text-xs text-zinc-200 hover:border-[#D4AF37]';

export default function CashierPage() {
    const [search, setSearch] = useState('');
    useOrderAlerts(null); // إشعار صوتي لكل الطلبات في لوحة الكاشير
    return (
        <div dir="rtl" className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-semibold text-white">لوحة الكاشير</h2>
                <input
                    className={`${inputClass} flex-1 min-w-[240px]`}
                    placeholder="بحث موحد (طاولة/طلب/موظف/مورد/صنف)..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
                <TablesCard search={search} />
                <MenusCard search={search} />
                <OrdersCard search={search} />
                <ActivityCard />
                <EmployeesCard search={search} />
                <PurchasesCard search={search} />
            </div>
        </div>
    );
}

function TablesCard({ search }) {
    const tables = useTables();
    const upsert = useUpsertTable();
    const remove = useDeleteTable();
    const [form, setForm] = useState({ table_number: '', passcode: '', status: 'available' });
    const filteredTables = useMemo(() => {
        const term = (search || '').toLowerCase();
        if (!term) return tables.data || [];
        return (tables.data || []).filter((t) => `${t.table_number}`.toLowerCase().includes(term));
    }, [tables.data, search]);

    const submit = (e) => {
        e.preventDefault();
        upsert.mutate(form, { onSuccess: () => setForm({ table_number: '', passcode: '', status: 'available' }) });
    };

    return (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
            <Header title="الطاولات" description="إضافة/تعديل/حذف طاولة مع كلمة مرور وحالة التوفر." />
            <form className="mt-3 flex flex-wrap gap-2 text-sm" onSubmit={submit}>
                <input
                    required
                    placeholder="رقم الطاولة"
                    className={inputClass}
                    value={form.table_number}
                    onChange={(e) => setForm({ ...form, table_number: e.target.value })}
                />
                <input
                    required
                    placeholder="كلمة المرور"
                    className={inputClass}
                    value={form.passcode}
                    onChange={(e) => setForm({ ...form, passcode: e.target.value })}
                />
                <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="available">متاحة</option>
                    <option value="occupied">مشغولة</option>
                    <option value="closed">مغلقة</option>
                </select>
                <button type="submit" className={btnGoldClass}>
                    حفظ
                </button>
            </form>
            <div className="mt-3 space-y-2 text-sm text-zinc-200">
                {filteredTables.map((t) => (
                    <div key={t.id} className="flex items-center justify-between rounded-lg border border-zinc-800 px-3 py-2">
                        <div className="flex items-center gap-3">
                            <span className="text-white">طاولة {t.table_number}</span>
                            <span className="text-xs text-zinc-500">{t.status}</span>
                        </div>
                        <div className="flex gap-2">
                            <button className={btnGhostClass} onClick={() => remove.mutate(t.id)}>
                                حذف
                            </button>
                            <button className={btnGhostClass} onClick={() => setForm({ ...t })}>
                                تعديل
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

function MenusCard({ search }) {
    const menus = useMenus();
    const upsertMenu = useUpsertMenu();
    const delMenu = useDeleteMenu();
    const upsertItem = useUpsertItem();
    const delItem = useDeleteItem();
    const [menuForm, setMenuForm] = useState({ name: '', order: 0, section: 'kitchen' });
    const [itemForm, setItemForm] = useState({ menu_id: '', name: '', price: 0, description: '', ingredients: '', tag: 'dine_in', image: null });
    const filteredMenus = useMemo(() => {
        const term = (search || '').toLowerCase();
        if (!term) return menus.data || [];
        return (menus.data || []).filter((m) => {
            const matchMenu = m.name?.toLowerCase().includes(term);
            const matchItem = (m.items || []).some((it) => it.name?.toLowerCase().includes(term));
            return matchMenu || matchItem;
        });
    }, [menus.data, search]);
    const itemTerm = (search || '').toLowerCase();

    const submitMenu = (e) => {
        e.preventDefault();
        upsertMenu.mutate(menuForm, { onSuccess: () => setMenuForm({ name: '', order: 0 }) });
    };
    const submitItem = (e) => {
        e.preventDefault();
        upsertItem.mutate(itemForm, { onSuccess: () => setItemForm({ menu_id: '', name: '', price: 0 }) });
    };

    return (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
            <Header title="القوائم والأصناف" description="حدد الوجهة (مطبخ/بار/أراكيل) لكل قائمة، وتحكم بالأصناف والصور." />
            <form className="mt-3 flex flex-wrap gap-2 text-sm" onSubmit={submitMenu}>
                <input
                    required
                    placeholder="اسم القائمة"
                    className={inputClass}
                    value={menuForm.name}
                    onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                />
                <input
                    type="number"
                    className={`${inputClass} w-24`}
                    placeholder="ترتيب"
                    value={menuForm.order}
                    onChange={(e) => setMenuForm({ ...menuForm, order: Number(e.target.value) })}
                />
                <select
                    className={`${inputClass} w-32`}
                    value={menuForm.section}
                    onChange={(e) => setMenuForm({ ...menuForm, section: e.target.value })}
                >
                    <option value="kitchen">المطبخ</option>
                    <option value="bar">البار</option>
                    <option value="shisha">الأراكيل</option>
                </select>
                <button className={btnGoldClass}>حفظ قائمة</button>
            </form>

            <form className="mt-3 flex flex-wrap gap-2 text-sm" onSubmit={submitItem}>
                <select
                    required
                    className={inputClass}
                    value={itemForm.menu_id}
                    onChange={(e) => setItemForm({ ...itemForm, menu_id: e.target.value })}
                >
                    <option value="">اختر قائمة</option>
                    {menus.data?.map((m) => (
                        <option key={m.id} value={m.id}>
                            {m.name}
                        </option>
                    ))}
                </select>
                <input
                    required
                    placeholder="اسم الصنف"
                    className={inputClass}
                    value={itemForm.name}
                    onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                />
                <input
                    type="number"
                    required
                    placeholder="السعر"
                    className={`${inputClass} w-24`}
                    value={itemForm.price}
                    onChange={(e) => setItemForm({ ...itemForm, price: Number(e.target.value) })}
                />
                <input
                    placeholder="وصف"
                    className={inputClass}
                    value={itemForm.description}
                    onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                />
                <input
                    placeholder="مكونات"
                    className={inputClass}
                    value={itemForm.ingredients}
                    onChange={(e) => setItemForm({ ...itemForm, ingredients: e.target.value })}
                />
                <select className={`${inputClass} w-28`} value={itemForm.tag} onChange={(e) => setItemForm({ ...itemForm, tag: e.target.value })}>
                    <option value="dine_in">صالة</option>
                    <option value="dine_out">سفري</option>
                </select>
                <input
                    type="file"
                    accept="image/*"
                    className={inputClass}
                    onChange={(e) => setItemForm({ ...itemForm, image: e.target.files?.[0] || null })}
                />
                <button className={btnGoldClass}>حفظ صنف</button>
            </form>

            <div className="mt-4 space-y-3 text-sm text-zinc-200">
                {filteredMenus.map((m) => (
                    <div key={m.id} className="rounded-xl border border-zinc-800 p-3">
                        <div className="mb-2 flex items-center justify-between">
                            <span className="font-semibold text-[#D4AF37]">{m.name}</span>
                            <div className="flex gap-2">
                                <button className={btnGhostClass} onClick={() => delMenu.mutate(m.id)}>
                                    حذف
                                </button>
                                <button className={btnGhostClass} onClick={() => setMenuForm({ id: m.id, name: m.name, order: m.order })}>
                                    تعديل
                                </button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            {m.items
                                ?.filter((it) => !itemTerm || it.name?.toLowerCase().includes(itemTerm))
                                .map((it) => (
                                <div key={it.id} className="flex items-center justify-between rounded-lg border border-zinc-800 px-3 py-2">
                                    <div>
                                        <p className="text-white">{it.name}</p>
                                        <p className="text-xs text-zinc-500">{it.price} ₪</p>
                                        {it.image_path && <img src={it.image_path} alt={it.name} className="mt-1 h-12 w-12 rounded object-cover" />}
                                    </div>
                                    <div className="flex gap-2">
                                        <button className={btnGhostClass} onClick={() => delItem.mutate(it.id)}>
                                            حذف
                                        </button>
                                        <button
                                            className={btnGhostClass}
                                            onClick={() =>
                                                setItemForm({
                                                    id: it.id,
                                                    menu_id: it.menu_id,
                                                    name: it.name,
                                                    price: it.price,
                                                })
                                            }
                                        >
                                            تعديل
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

function OrdersCard({ search }) {
    const now = dayjs();
    const businessDate = (now.hour() < 3 ? now.subtract(1, 'day') : now).format('YYYY-MM-DD');
    const [filters, setFilters] = useState({ table_number: '', status: '', date: businessDate });
    const [exportRange, setExportRange] = useState({ from: businessDate, to: businessDate });
    const orders = useOrders(filters);
    const update = useUpdateOrder();
    const del = useDeleteOrder();
    const [edit, setEdit] = useState({ id: null, discount_pct: 0, payment_method: 'cash', status: 'new' });
    const { user } = useAuthStore();
    const { addToast } = useToast();
    const statusOptions = [
        { value: 'new', label: 'جديد' },
        { value: 'preparing', label: 'قيد التحضير' },
        { value: 'ready', label: 'جاهز' },
        { value: 'canceled', label: 'ملغى' },
        { value: 'completed', label: 'مكتمل' },
    ];
    const statusLabel = (value) => statusOptions.find((s) => s.value === value)?.label || value;
    const payLabel = (value) => (value === 'bank' ? 'بنكي' : value === 'cash' ? 'نقدي' : value || '-');
    const orderTotal = (o) =>
        (o.items || []).reduce((sum, line) => sum + Number(line.price || 0) * Number(line.quantity || 0), 0) -
        (((o.discount_pct || 0) / 100) *
            (o.items || []).reduce((sum, line) => sum + Number(line.price || 0) * Number(line.quantity || 0), 0));
    const ratingStars = (rating) =>
        rating
            ? Array.from({ length: 5 })
                  .map((_, idx) => (idx < rating ? '★' : '☆'))
                  .join('')
            : '';

    const submit = (e) => {
        e.preventDefault();
        if (edit.id) {
            update.mutate(edit, {
                onSuccess: () => addToast({ type: 'success', message: 'تم تحديث الطلب' }),
                onError: () => addToast({ type: 'error', message: 'تعذّر تحديث الطلب' }),
            });
        }
    };

    const markPaid = (order) => {
        update.mutate(
            {
                id: order.id,
                status: 'completed',
                payment_method: order.payment_method || 'cash',
            },
            {
                onSuccess: () => addToast({ type: 'success', message: 'تم التحصيل' }),
                onError: () => addToast({ type: 'error', message: 'تعذّر التحصيل' }),
            }
        );
    };
    const exportFile = async (type) => {
        try {
            const { data } = await api.get(`/reports/orders/${type}`, {
                params: exportRange,
                responseType: 'blob',
            });
            const blob = new Blob([data], {
                type: type === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = type === 'pdf' ? 'orders-report.pdf' : 'orders-report.xlsx';
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (e) {
            addToast({ type: 'error', message: 'تعذّر تصدير التقرير. تحقق من الصلاحيات أو جرّب مجدداً.' });
        }
    };
    const filteredOrders = useMemo(() => {
        const term = (search || '').toLowerCase();
        if (!term) return orders.data?.data || [];
        return (orders.data?.data || []).filter((o) => `${o.id}`.includes(term) || `${o.table?.table_number || ''}`.toLowerCase().includes(term));
    }, [orders.data, search]);
    const orderStats = useMemo(() => {
        const list = orders.data?.data || [];
        const totalSales = list.reduce((sum, o) => sum + orderTotal(o), 0);
        const canceled = list.filter((o) => o.status === 'canceled').length;
        const completed = list.filter((o) => o.status === 'completed').length;
        return { count: list.length, totalSales, canceled, completed };
    }, [orders.data]);
    const exportQuery = new URLSearchParams();
    if (exportRange.from) exportQuery.append('from', exportRange.from);
    if (exportRange.to) exportQuery.append('to', exportRange.to);
    const exportSuffix = exportQuery.toString() ? `?${exportQuery.toString()}` : '';

    return (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
            <Header title="الخصم والفواتير" description="خصم نسبة، طريقة دفع، تحديث حالة الطلب، وتصدير التقارير." />
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
                <input
                    className={inputClass}
                    placeholder="بحث برقم الطاولة"
                    value={filters.table_number}
                    onChange={(e) => setFilters({ ...filters, table_number: e.target.value })}
                />
                <input
                    type="date"
                    className={inputClass}
                    value={filters.date}
                    onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                />
                <select
                    className={inputClass}
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                    <option value="">كل الحالات</option>
                    {statusOptions.map((s) => (
                        <option key={s.value} value={s.value}>
                            {s.label}
                        </option>
                    ))}
                </select>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-zinc-300">
                <div className="rounded-lg border border-zinc-800 px-3 py-2">عدد الطلبات: {orderStats.count}</div>
                <div className="rounded-lg border border-zinc-800 px-3 py-2">إجمالي المبيعات: {orderStats.totalSales.toFixed(2)} ₪</div>
                <div className="rounded-lg border border-zinc-800 px-3 py-2">المكتملة: {orderStats.completed}</div>
                <div className="rounded-lg border border-zinc-800 px-3 py-2">الملغاة: {orderStats.canceled}</div>
            </div>

            <form className="mt-3 flex flex-wrap gap-2 text-sm" onSubmit={submit}>
                <select
                    className={inputClass}
                    value={edit.id || ''}
                    onChange={(e) => setEdit({ ...edit, id: Number(e.target.value) })}
                >
                    <option value="">اختر طلب</option>
                    {filteredOrders.map((o) => (
                        <option key={o.id} value={o.id}>
                            طلب #{o.id} — طاولة {o.table?.table_number || 'خارجية'}
                        </option>
                    ))}
                </select>
                <input
                    type="number"
                    className={`${inputClass} w-24`}
                    placeholder="خصم %"
                    value={edit.discount_pct}
                    onChange={(e) => setEdit({ ...edit, discount_pct: Number(e.target.value) })}
                />
                <select
                    className={inputClass}
                    value={edit.payment_method}
                    onChange={(e) => setEdit({ ...edit, payment_method: e.target.value })}
                >
                    <option value="cash">نقدي</option>
                    <option value="bank">بنكي</option>
                </select>
                <select className={inputClass} value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>
                    {statusOptions.map((s) => (
                        <option key={s.value} value={s.value}>
                            {s.label}
                        </option>
                    ))}
                </select>
                <button className={btnGoldClass}>تحديث</button>
            </form>
            <div className="mt-3 max-h-64 space-y-2 overflow-y-auto text-sm text-zinc-200">
                {filteredOrders.map((o) => (
                    <div key={o.id} className="flex items-center justify-between rounded-lg border border-zinc-800 px-3 py-2">
                        <div>
                            <p className="text-white">
                                طلب #{o.id} — طاولة {o.table?.table_number || 'خارجية'} — {orderTotal(o).toFixed(2)} ₪
                            </p>
                            <p className="text-xs text-zinc-500">
                                حالة: {statusLabel(o.status)} · دفع: {payLabel(o.payment_method)} · خصم: {o.discount_pct}%
                            </p>
                            {o.rating && (
                                <p className="text-xs text-amber-400">
                                    تقييم الزبون: {ratingStars(o.rating)} ({o.rating}/5){' '}
                                    {o.rating_comment ? `— ${o.rating_comment}` : ''}
                                </p>
                            )}
                        </div>
                        <div className="flex gap-2">
                            <button
                                className={btnGhostClass}
                                onClick={() =>
                                    del.mutate(o.id, {
                                        onSuccess: () => addToast({ type: 'success', message: 'تم حذف الطلب' }),
                                        onError: () => addToast({ type: 'error', message: 'تعذّر حذف الطلب' }),
                                    })
                                }
                            >
                                حذف
                            </button>
                            {['cashier', 'owner'].includes(user?.role) && o.status !== 'completed' && (
                                <button className={btnGoldClass} onClick={() => markPaid(o)}>
                                    تم الدفع
                                </button>
                            )}
                            <button
                                className={btnGhostClass}
                                onClick={() =>
                                    setEdit({
                                        id: o.id,
                                        discount_pct: o.discount_pct,
                                        payment_method: o.payment_method || 'cash',
                                        status: o.status,
                                    })
                                }
                            >
                                تعديل
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <input
                    type="date"
                    className={inputClass}
                    value={exportRange.from}
                    onChange={(e) => setExportRange({ ...exportRange, from: e.target.value })}
                    title="من تاريخ"
                />
                <input
                    type="date"
                    className={inputClass}
                    value={exportRange.to}
                    onChange={(e) => setExportRange({ ...exportRange, to: e.target.value })}
                    title="إلى تاريخ"
                />
                <button type="button" className={btnGhostClass} onClick={() => exportFile('pdf')}>
                    تصدير PDF
                </button>
                <button type="button" className={btnGhostClass} onClick={() => exportFile('excel')}>
                    تصدير Excel
                </button>
            </div>
        </section>
    );
}

function ActivityCard() {
    const user = useAuthStore((s) => s.user);
    const { i18n } = useTranslation();
    const [filter, setFilter] = useState({
        role: user?.role === 'owner' ? '' : user?.role || '',
        entity_type: '',
        action: '',
        from: '',
        to: '',
    });
    const setQuickRange = (days) => {
        const to = dayjs().format('YYYY-MM-DD');
        const from = dayjs().subtract(days, 'day').format('YYYY-MM-DD');
        setFilter((f) => ({ ...f, from, to }));
    };

    // اضبط مرشح الدور بعد تسجيل الدخول لتبسيط الفلترة تلقائياً
    React.useEffect(() => {
        if (!user) return;
        setFilter((f) => ({
            ...f,
            role: user.role === 'owner' ? '' : user.role,
        }));
    }, [user]);

    const activities = useActivities(filter);

    const label = (action) => {
        const lang = i18n.language || 'ar';
        const map = {
            'order.create': { ar: 'إنشاء طلب', en: 'Order created' },
            'order.update': { ar: 'تحديث طلب', en: 'Order updated' },
            'order.delete': { ar: 'حذف طلب', en: 'Order deleted' },
            'order.create.public': { ar: 'طلب زائر', en: 'Visitor order' },
            'order.update.status': { ar: 'تحديث حالة طلب', en: 'Order status updated' },
            'table.create': { ar: 'إضافة طاولة', en: 'Table created' },
            'table.update': { ar: 'تحديث طاولة', en: 'Table updated' },
            'table.delete': { ar: 'حذف طاولة', en: 'Table deleted' },
            'menu.create': { ar: 'إضافة قائمة', en: 'Menu created' },
            'menu.update': { ar: 'تحديث قائمة', en: 'Menu updated' },
            'menu.delete': { ar: 'حذف قائمة', en: 'Menu deleted' },
            'item.create': { ar: 'إضافة صنف', en: 'Item created' },
            'item.update': { ar: 'تحديث صنف', en: 'Item updated' },
            'item.delete': { ar: 'حذف صنف', en: 'Item deleted' },
            'purchase.create': { ar: 'تسجيل شراء', en: 'Purchase recorded' },
            'purchase.update': { ar: 'تحديث شراء', en: 'Purchase updated' },
            'purchase.delete': { ar: 'حذف شراء', en: 'Purchase deleted' },
            'employee.create': { ar: 'إضافة موظف', en: 'Employee added' },
            'employee.update': { ar: 'تحديث موظف', en: 'Employee updated' },
            'employee.delete': { ar: 'حذف موظف', en: 'Employee deleted' },
        };
        const entry = map[action];
        return entry ? entry[lang.startsWith('en') ? 'en' : 'ar'] : action;
    };

    const roleLabel = (role) => {
        const map = {
            cashier: 'الكاشير',
            kitchen: 'المطبخ',
            bar: 'البار',
            shisha: 'الأراكيل',
            owner: 'المالك',
            service: 'الضيافة',
        };
        return map[role] || role || '-';
    };

    const entityLabel = (entityType) => {
        const map = {
            'App\\Models\\Order': 'طلب',
            'App\\Models\\Table': 'طاولة',
            'App\\Models\\Menu': 'قائمة',
            'App\\Models\\Item': 'صنف',
            'App\\Models\\Purchase': 'شراء',
            'App\\Models\\Employee': 'موظف',
        };
        return map[entityType] || entityType || '';
    };

    return (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
            <Header title="سجل النشاطات" description="فلترة بالزمن والمستخدم والقسم." />
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
                <select
                    className={inputClass}
                    value={filter.role}
                    disabled={user?.role !== 'owner'}
                    onChange={(e) => setFilter({ ...filter, role: e.target.value })}
                >
                    <option value="">كل الأدوار</option>
                    <option value="cashier">cashier</option>
                    <option value="kitchen">kitchen</option>
                    <option value="bar">bar</option>
                    <option value="shisha">shisha</option>
                    <option value="owner">owner</option>
                </select>
                <input
                    className={inputClass}
                    placeholder="نوع الكيان (Order/Table/...)"
                    value={filter.entity_type}
                    onChange={(e) => setFilter({ ...filter, entity_type: e.target.value })}
                />
                <select
                    className={inputClass}
                    value={filter.action}
                    onChange={(e) => setFilter({ ...filter, action: e.target.value })}
                >
                    <option value="">كل الأفعال</option>
                    {Object.keys({
                        'order.create': 1,
                        'order.update': 1,
                        'order.delete': 1,
                        'order.create.public': 1,
                        'order.update.status': 1,
                        'table.create': 1,
                        'table.update': 1,
                        'table.delete': 1,
                        'menu.create': 1,
                        'menu.update': 1,
                        'menu.delete': 1,
                        'item.create': 1,
                        'item.update': 1,
                        'item.delete': 1,
                        'purchase.create': 1,
                        'purchase.update': 1,
                        'purchase.delete': 1,
                        'employee.create': 1,
                        'employee.update': 1,
                        'employee.delete': 1,
                    }).map((key) => (
                        <option key={key} value={key}>
                            {label(key)}
                        </option>
                    ))}
                </select>
                <input
                    type="date"
                    className={inputClass}
                    value={filter.from}
                    onChange={(e) => setFilter({ ...filter, from: e.target.value })}
                    title="من تاريخ"
                />
                <input
                    type="date"
                    className={inputClass}
                    value={filter.to}
                    onChange={(e) => setFilter({ ...filter, to: e.target.value })}
                    title="إلى تاريخ"
                />
                <div className="flex gap-2">
                    <button type="button" className={btnGhostClass} onClick={() => setQuickRange(0)}>
                        اليوم
                    </button>
                    <button type="button" className={btnGhostClass} onClick={() => setQuickRange(7)}>
                        آخر 7 أيام
                    </button>
                </div>
            </div>
            <div className="mt-3 max-h-64 space-y-2 overflow-y-auto text-sm text-zinc-200">
                {activities.data?.data?.map((a) => (
                    <div key={a.id} className="rounded-lg border border-zinc-800 px-3 py-2">
                        <p className="text-white">{label(a.action)}</p>
                        <p className="text-xs text-zinc-500">
                            {roleLabel(a.role)} · {entityLabel(a.entity_type)} #{a.entity_id || '-'} · {dayjs(a.created_at).format('YYYY-MM-DD HH:mm')}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}

function EmployeesCard({ search }) {
    const list = useEmployees();
    const upsert = useUpsertEmployee();
    const del = useDeleteEmployee();
    const [form, setForm] = useState({
        name: '',
        phone: '',
        work_date: dayjs().format('YYYY-MM-DD'),
        salary: 0,
        pay_method: 'cash',
        hours: 0,
        advance: 0,
        add_hours: 0,
        paid: false,
    });
    const filteredEmployees = useMemo(() => {
        const term = (search || '').toLowerCase();
        if (!term) return list.data || [];
        return (list.data || []).filter((e) => e.name?.toLowerCase().includes(term));
    }, [list.data, search]);

    const submit = (e) => {
        e.preventDefault();
        const hoursTotal = Number(form.hours || 0) + Number(form.add_hours || 0);
        const payload = { ...form, hours: hoursTotal };
        delete payload.add_hours;
        upsert.mutate(payload, {
            onSuccess: () =>
                setForm({
                    name: '',
                    phone: '',
                    work_date: dayjs().format('YYYY-MM-DD'),
                    salary: 0,
                    pay_method: 'cash',
                    hours: 0,
                    advance: 0,
                    add_hours: 0,
                    paid: false,
                }),
        });
    };

    return (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
            <Header title="الموظفون" description="اسم الموظف، رقم الجوال، التاريخ/اليوم، ساعات العمل، الراتب (نقدي/بنكي)، الإجمالي، والمتبقي." />
            <div className="mt-2 grid grid-cols-2 gap-2 rounded-lg border border-zinc-800 bg-black/40 p-2 text-[11px] text-zinc-400 md:grid-cols-3">
                <span>الاسم · رقم الجوال</span>
                <span>التاريخ/اليوم · ساعات العمل · الراتب (نقدي/بنكي)</span>
                <span className="md:text-right">الإجمالي · المتبقي · السلف</span>
            </div>
            <form className="mt-3 flex flex-wrap gap-2 text-sm" onSubmit={submit}>
                <input className={inputClass} placeholder="الاسم" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <input className={`${inputClass} w-36`} placeholder="رقم الجوال" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <input
                    className={`${inputClass} w-40`}
                    type="date"
                    value={form.work_date}
                    onChange={(e) => setForm({ ...form, work_date: e.target.value })}
                />
                <input
                    className={`${inputClass} w-24`}
                    type="number"
                    placeholder="الراتب"
                    value={form.salary}
                    onChange={(e) => setForm({ ...form, salary: Number(e.target.value) })}
                />
                <select className={`${inputClass} w-32`} value={form.pay_method} onChange={(e) => setForm({ ...form, pay_method: e.target.value })}>
                    <option value="cash">نقدي</option>
                    <option value="bank">بنكي</option>
                </select>
                <input
                    className={`${inputClass} w-24`}
                    type="number"
                    placeholder="الساعات"
                    value={form.hours}
                    onChange={(e) => setForm({ ...form, hours: Number(e.target.value) })}
                />
                <input
                    className={`${inputClass} w-24`}
                    type="number"
                    placeholder="السلف"
                    value={form.advance}
                    onChange={(e) => setForm({ ...form, advance: Number(e.target.value) })}
                />
                <select className={`${inputClass} w-32`} value={form.paid ? 'yes' : 'no'} onChange={(e) => setForm({ ...form, paid: e.target.value === 'yes' })}>
                    <option value="no">غير مدفوع هذا الأسبوع</option>
                    <option value="yes">مدفوع هذا الأسبوع</option>
                </select>
                <button className={btnGoldClass}>حفظ</button>
            </form>
            <div className="mt-3 max-h-56 space-y-2 overflow-y-auto text-sm text-zinc-200">
                {filteredEmployees.map((e) => (
                    <div key={e.id} className="flex items-center justify-between rounded-lg border border-zinc-800 px-3 py-2">
                        <div className="space-y-1">
                            <p className="text-white">{e.name}</p>
                            {e.phone && <p className="text-xs text-zinc-500">جوال: {e.phone}</p>}
                            <p className="text-xs text-zinc-500">
                                التاريخ: {dayjs(e.work_date || e.updated_at || e.created_at).format('YYYY-MM-DD')} · اليوم: {dayjs(e.work_date || e.updated_at || e.created_at).format('dddd')}
                            </p>
                            <p className="text-xs text-zinc-500">
                                ساعات العمل: {e.hours} · الراتب: {e.salary} ₪ ({e.pay_method === 'bank' ? 'بنكي' : 'نقدي'})
                            </p>
                            <p className="text-xs text-zinc-500">
                                الإجمالي: {e.salary} ₪ · المتبقي له: {Math.max(e.salary - (e.advance ?? 0), 0)} ₪
                            </p>
                            <p className="text-xs text-zinc-500">حالة الدفع للأسبوع: {e.paid ? 'مدفوع' : 'غير مدفوع'}</p>
                        </div>
                        <div className="flex gap-2">
                            <button className={btnGhostClass} onClick={() => del.mutate(e.id)}>
                                حذف
                            </button>
                            <button
                                className={btnGhostClass}
                                onClick={() =>
                                                                        setForm({
                                        id: e.id,
                                        name: e.name,
                                        salary: e.salary,
                                        hours: e.hours,
                                        advance: e.advance ?? 0,
                                        paid: e.paid,
                                    })
                                }
                            >
                                تعديل
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

function PurchasesCard({ search }) {
    const list = usePurchases();
    const upsert = useUpsertPurchase();
    const del = useDeletePurchase();
    const [form, setForm] = useState({
        invoice_no: '',
        item: '',
        amount: 0,
        supplier_name: '',
        pay_method: 'cash',
        purchased_at: dayjs().format('YYYY-MM-DD'),
    });
    const filteredPurchases = useMemo(() => {
        const term = (search || '').toLowerCase();
        if (!term) return list.data?.data || [];
        return (list.data?.data || []).filter(
            (p) => p.item?.toLowerCase().includes(term) || (p.supplier_name || '').toLowerCase().includes(term)
        );
    }, [list.data, search]);

    const submit = (e) => {
        e.preventDefault();
        upsert.mutate(form, {
            onSuccess: () =>
                setForm({
                    invoice_no: '',
                    item: '',
                    amount: 0,
                    supplier_name: '',
                    pay_method: 'cash',
                    purchased_at: dayjs().format('YYYY-MM-DD'),
                }),
        });
    };

    return (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
            <Header
                title="المشتريات"
                description="رقم الفاتورة، اسم المورد، طريقة الدفع (نقدي/بنكي)، اليوم/التاريخ."
            />
            <form className="mt-3 flex flex-wrap gap-2 text-sm" onSubmit={submit}>
                <input
                    className={`${inputClass} w-36`}
                    placeholder="رقم الفاتورة"
                    value={form.invoice_no}
                    onChange={(e) => setForm({ ...form, invoice_no: e.target.value })}
                />
                <input className={inputClass} placeholder="الصنف" required value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} />
                <input
                    className={`${inputClass} w-24`}
                    type="number"
                    placeholder="السعر"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                />
                <input
                    className={inputClass}
                    placeholder="اسم المورد"
                    value={form.supplier_name}
                    onChange={(e) => setForm({ ...form, supplier_name: e.target.value })}
                />
                <input
                    className={`${inputClass} w-40`}
                    type="date"
                    value={form.purchased_at}
                    onChange={(e) => setForm({ ...form, purchased_at: e.target.value })}
                />
                <select className={`${inputClass} w-28`} value={form.pay_method} onChange={(e) => setForm({ ...form, pay_method: e.target.value })}>
                    <option value="cash">نقدي</option>
                    <option value="bank">بنكي</option>
                </select>
                <button className={btnGoldClass}>حفظ</button>
            </form>
            <div className="mt-3 max-h-56 space-y-2 overflow-y-auto text-sm text-zinc-200">
                {filteredPurchases.map((p) => (
                    <div key={p.id} className="flex items-center justify-between rounded-lg border border-zinc-800 px-3 py-2">
                        <div>
                            <p className="text-white">
                                رقم الفاتورة {p.invoice_no || `#${p.id}`} — {p.item}
                            </p>
                            <p className="text-xs text-zinc-500">
                                اسم المورد: {p.supplier_name || '-'} · طريقة الدفع: {p.pay_method === 'cash' ? 'نقدي' : 'بنكي'}
                            </p>
                            <p className="text-xs text-zinc-500">
                                المبلغ: {p.amount} ₪ · التاريخ: {p.purchased_at ? dayjs(p.purchased_at).format('YYYY-MM-DD') : '-'} · اليوم:{' '}
                                {p.purchased_at ? dayjs(p.purchased_at).format('dddd') : '-'}
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <button className={btnGhostClass} onClick={() => del.mutate(p.id)}>
                                حذف
                            </button>
                            <button
                                className={btnGhostClass}
                                onClick={() =>
                                    setForm({
                                        id: p.id,
                                        item: p.item,
                                        amount: p.amount,
                                        supplier_name: p.supplier_name,
                                        pay_method: p.pay_method,
                                    })
                                }
                            >
                                تعديل
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

function Header({ title, description }) {
    return (
        <div className="flex items-start justify-between gap-3">
            <div>
                <p className="text-[#D4AF37] font-semibold">{title}</p>
                <p className="text-xs text-zinc-400">{description}</p>
            </div>
        </div>
    );
}






