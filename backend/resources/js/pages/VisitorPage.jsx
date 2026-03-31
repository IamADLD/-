import React, { useMemo, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { SparklesIcon, CreditCardIcon, ShoppingBagIcon } from './icons';
import { usePublicMenus, usePublicTables, useCreatePublicOrder, usePublicOrderStatus, usePublicRateOrder } from '../api/hooks';
import dayjs from 'dayjs';

export default function VisitorPage() {
    const { t } = useTranslation();
    const tables = usePublicTables();
    const menus = usePublicMenus();
    const createOrder = useCreatePublicOrder();
    const rateOrder = usePublicRateOrder();

    const publicTables = useMemo(() => (Array.isArray(tables.data) ? tables.data : []), [tables.data]);
    const [form, setForm] = useState({
        table_number: '',
        passcode: '',
        customer_name: '',
        phone: '',
        persons: 1,
        channel: 'dine_in',
        section: 'mixed',
        payment_method: 'cash',
    });
    const [statusForm, setStatusForm] = useState({ table_number: '', passcode: '' });
    const statusQuery = usePublicOrderStatus(statusForm);
    const [cart, setCart] = useState({});
    const [rating, setRating] = useState(5);
    const [ratingComment, setRatingComment] = useState('');
    const [rateMessage, setRateMessage] = useState('');

    // أبقِ بيانات التتبع محدثة من نموذج الطلب لتسهيل التقييم
    useEffect(() => {
        setStatusForm((prev) => ({
            table_number: prev.table_number || form.table_number,
            passcode: prev.passcode || form.passcode,
        }));
    }, [form.table_number, form.passcode]);

    const subtotal = useMemo(() => Object.values(cart).reduce((sum, line) => sum + line.price * line.quantity, 0), [cart]);

    const addItem = (item) => {
        setCart((prev) => {
            const existing = prev[item.id];
            const qty = existing ? existing.quantity + 1 : 1;
            return {
                ...prev,
                [item.id]: {
                    item_id: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: qty,
                    note: existing?.note || '',
                },
            };
        });
    };

    const updateQty = (id, qty) => {
        if (qty <= 0) {
            setCart((prev) => {
                const copy = { ...prev };
                delete copy[id];
                return copy;
            });
        } else {
            setCart((prev) => ({ ...prev, [id]: { ...prev[id], quantity: qty } }));
        }
    };
    const updateNote = (id, note) => {
        setCart((prev) => ({ ...prev, [id]: { ...prev[id], note } }));
    };

    const [error, setError] = useState('');

    const submitOrder = async () => {
        const items = Object.values(cart);
        if (!items.length) return setError('أضف صنفاً واحداً على الأقل.');
        if (!form.table_number || !form.passcode || !form.customer_name || !form.phone) {
            return setError('املأ بيانات الطاولة والاسم والجوال.');
        }
        setError('');
        try {
            await createOrder.mutateAsync({
                ...form,
                items: items.map((i) => ({
                    item_id: i.item_id,
                    quantity: i.quantity,
                    price: i.price,
                    note: i.note,
                })),
            });
            setCart({});
            setRateMessage('');
            setStatusForm({ table_number: form.table_number, passcode: form.passcode });
            statusQuery.refetch?.();
        } catch (e) {
            setError('تعذر إرسال الطلب، تحقق من كلمة مرور الطاولة أو الحقول.');
        }
    };

    const submitRating = async () => {
        if (!statusForm.table_number || !statusForm.passcode) {
            return setRateMessage('أدخل رقم الطاولة وكلمة المرور أولاً.');
        }
        try {
            await rateOrder.mutateAsync({
                table_number: statusForm.table_number,
                passcode: statusForm.passcode,
                rating,
                comment: ratingComment,
            });
            setRateMessage('شكراً لتقييمك!');
            statusQuery.refetch?.();
        } catch (e) {
            setRateMessage('تعذر إرسال التقييم، حاول مجدداً.');
        }
    };

    return (
        <div className="space-y-10">
            {/* عرض القوائم والأصناف في البداية للزائر */}
            <section className="grid gap-6 md:grid-cols-3">
                <div className="md:col-span-2 space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        {menus.data?.map((menu) => (
                            <div key={menu.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
                                <div className="mb-2 flex items-center justify-between">
                                    <h3 className="text-lg font-semibold text-[#D4AF37]">{menu.name}</h3>
                                    <span className="rounded-full bg-[#D4AF37]/10 px-3 py-1 text-xs text-[#D4AF37]">
                                        {menu.items?.length || 0} أصناف
                                    </span>
                                </div>
                                <div className="space-y-3">
                                    {(menu.items || []).map((item) => (
                                        <div
                                            key={item.id}
                                            className="group flex gap-4 rounded-xl border border-zinc-800/80 bg-gradient-to-br from-black via-zinc-900 to-black p-3 shadow-sm shadow-black/40 transition hover:-translate-y-1 hover:border-[#D4AF37]/60"
                                        >
                                            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
                                                {item.image_path ? (
                                                    <img
                                                        src={item.image_path}
                                                        alt={item.name}
                                                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <div className="flex h-full w-full items-center justify-center text-xs text-zinc-500">
                                                        لا صورة
                                                    </div>
                                                )}
                                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-semibold text-white">{item.name}</p>
                                                {item.description && <p className="text-sm text-zinc-400">{item.description}</p>}
                                                {item.ingredients && (
                                                    <p className="text-xs text-zinc-500">المكونات: {item.ingredients}</p>
                                                )}
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[#D4AF37] font-semibold">{item.price} ₪</p>
                                                <p className="text-xs text-zinc-500">{item.tag === 'dine_out' ? 'سفري' : 'صالة'}</p>
                                                <button
                                                    onClick={() => addItem(item)}
                                                    className="mt-2 rounded-full bg-[#D4AF37] px-3 py-1 text-xs font-semibold text-black shadow-lg shadow-yellow-900/30 transition group-hover:-translate-y-0.5"
                                                >
                                                    إضافة
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="rounded-2xl border border-zinc-800 bg-black/50 p-4">
                        <div className="mb-3 flex items-center justify-between">
                            <p className="font-semibold text-[#D4AF37]">السلة</p>
                            <span className="text-sm text-zinc-400">المجموع: {subtotal.toFixed(2)} ₪</span>
                        </div>
                        <div className="space-y-3">
                            {Object.values(cart).length === 0 && <p className="text-sm text-zinc-500">لا توجد أصناف.</p>}
                            {Object.values(cart).map((line) => (
                                <div key={line.item_id} className="space-y-2 rounded-xl border border-zinc-800 p-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <p className="text-white">{line.name}</p>
                                            <p className="text-xs text-zinc-500">{line.price} ₪</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="number"
                                                min={0}
                                                className="w-16 rounded-lg border border-zinc-700 bg-black px-2 py-1 text-white"
                                                value={line.quantity}
                                                onChange={(e) => updateQty(line.item_id, Number(e.target.value))}
                                            />
                                            <span className="text-sm text-[#D4AF37]">
                                                {line.quantity} × {line.price} = {(line.price * line.quantity).toFixed(2)} ₪
                                            </span>
                                        </div>
                                    </div>
                                    <input
                                        className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-xs text-white placeholder:text-zinc-500"
                                        placeholder="ملاحظة للصنف (اختياري، مثل بدون بصل)"
                                        value={line.note || ''}
                                        onChange={(e) => updateNote(line.item_id, e.target.value)}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-3">
                    <p className="font-semibold text-[#D4AF37]">اختيار الطاولة</p>
                    <select
                        className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white"
                        value={form.table_number}
                        onChange={(e) => setForm({ ...form, table_number: e.target.value })}
                    >
                        <option value="">اختر طاولة شاغرة</option>
                        {publicTables.map((t) => (
                            <option key={t.id} value={t.table_number}>
                                طاولة {t.table_number} — {t.status}
                            </option>
                        ))}
                    </select>
                    <input
                        className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white"
                        placeholder="كلمة مرور الطاولة"
                        value={form.passcode}
                        onChange={(e) => setForm({ ...form, passcode: e.target.value })}
                    />
                    <input
                        className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white"
                        placeholder="اسم الحجز"
                        value={form.customer_name}
                        onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                    />
                    <input
                        className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white"
                        placeholder="رقم الجوال"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                    <div className="flex gap-2">
                        <input
                            type="number"
                            min={1}
                            className="w-1/2 rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white"
                            value={form.persons}
                            onChange={(e) => setForm({ ...form, persons: Number(e.target.value) })}
                        />
                        <select
                            className="w-1/2 rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white"
                            value={form.payment_method}
                            onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                        >
                            <option value="cash">دفع نقدي</option>
                            <option value="bank">دفع بنكي</option>
                        </select>
                    </div>
                    <div className="text-xs text-zinc-500">الحجز الفوري: {dayjs().format('HH:mm')}</div>
                    <button
                        onClick={submitOrder}
                        disabled={createOrder.isLoading}
                        className="w-full rounded-lg bg-[#D4AF37] px-4 py-2 text-sm font-semibold text-black shadow-lg shadow-yellow-900/30 transition hover:-translate-y-0.5 disabled:opacity-50"
                    >
                        {createOrder.isSuccess ? 'تم إرسال الطلب' : 'ابدأ الطلب'}
                    </button>
                    {error && <p className="text-xs text-red-400">{error}</p>}
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-3">
                    <p className="font-semibold text-[#D4AF37]">فحص حالة الطلب</p>
                    <select
                        className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white"
                        value={statusForm.table_number}
                        onChange={(e) => setStatusForm({ ...statusForm, table_number: e.target.value })}
                    >
                        <option value="">اختر طاولة</option>
                        {publicTables.map((t) => (
                            <option key={t.id} value={t.table_number}>
                                طاولة {t.table_number}
                            </option>
                        ))}
                    </select>
                    <input
                        className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white"
                        placeholder="كلمة مرور الطاولة"
                        value={statusForm.passcode}
                        onChange={(e) => setStatusForm({ ...statusForm, passcode: e.target.value })}
                    />
                    <button
                        type="button"
                        onClick={() => statusQuery.refetch()}
                        disabled={!statusForm.table_number || !statusForm.passcode || statusQuery.isFetching}
                        className="rounded-lg bg-[#D4AF37] px-4 py-2 text-sm font-semibold text-black shadow-lg shadow-yellow-900/30 transition hover:-translate-y-0.5 disabled:opacity-50"
                    >
                        تحديث الحالة
                    </button>
                    {statusQuery.isLoading && <p className="text-xs text-zinc-500">جاري التحميل...</p>}
                    {statusQuery.isError && <p className="text-xs text-red-400">تعذر جلب الحالة. تحقق من البيانات.</p>}
                    {statusQuery.data && statusQuery.data.status !== 'none' && (
                        <div className="space-y-1 text-sm text-zinc-200">
                            <p>الطلب #{statusQuery.data.order_id} · الحالة: {statusLabel(statusQuery.data.status)}</p>
                            <p>الإجمالي: {statusQuery.data.total} ₪ · الدفع: {statusQuery.data.payment_method || '-'}</p>
                            <p className="text-xs text-zinc-500">
                                آخر تحديث: {statusQuery.data.updated_at ? dayjs(statusQuery.data.updated_at).format('YYYY-MM-DD HH:mm') : '-'}
                            </p>
                        </div>
                    )}
                    {statusQuery.data?.status === 'none' && <p className="text-xs text-zinc-500">لا يوجد طلب نشط لهذه الطاولة.</p>}

                    {/* التقييم داخل بطاقة فحص الحالة */}
                    <div className="space-y-2 border-t border-zinc-800 pt-3">
                        <p className="text-sm text-white">قيّم تجربتك</p>
                        <div className="flex items-center gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    className={`h-9 w-9 rounded-full border ${
                                        rating >= star ? 'border-yellow-400 bg-yellow-500/20 text-yellow-300' : 'border-zinc-700 text-zinc-400'
                                    }`}
                                    onClick={() => setRating(star)}
                                    disabled={!!statusQuery.data?.rating}
                                    title={!statusQuery.data?.rating && statusQuery.data?.status !== 'completed' ? 'سيُقبل الإرسال بعد اكتمال الطلب' : ''}
                                >
                                    ★
                                </button>
                            ))}
                        </div>
                        <textarea
                            className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white placeholder:text-zinc-500"
                            rows={3}
                            placeholder="ملاحظات إضافية (اختياري)"
                            value={ratingComment}
                            onChange={(e) => setRatingComment(e.target.value)}
                            disabled={!!statusQuery.data?.rating}
                        />
                        <button
                            type="button"
                            className="w-full rounded-lg bg-[#D4AF37] px-4 py-2 text-sm font-semibold text-black disabled:opacity-60"
                            onClick={submitRating}
                            disabled={
                                !!statusQuery.data?.rating ||
                                rateOrder.isLoading ||
                                !statusForm.table_number ||
                                !statusForm.passcode ||
                                statusQuery.data?.status !== 'completed'
                            }
                        >
                            إرسال التقييم
                        </button>
                        {statusQuery.data?.status !== 'completed' && (
                            <p className="text-xs text-zinc-500">التقييم يتاح بعد اكتمال الطلب.</p>
                        )}
                        {statusQuery.data?.rating && (
                            <div className="flex items-center gap-2 text-xs text-emerald-400">
                                <span>تم استلام تقييمك:</span>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <span key={star} className={statusQuery.data.rating >= star ? 'text-yellow-300' : 'text-zinc-600'}>
                                        ★
                                    </span>
                                ))}
                                {statusQuery.data.rating_comment && <span className="text-zinc-200">— {statusQuery.data.rating_comment}</span>}
                            </div>
                        )}
                        {rateMessage && <p className="text-xs text-emerald-400">{rateMessage}</p>}
                    </div>
                </div>
            </section>

            {/* قسم تعريفي مبسّط */}
            <section className="grid gap-6 rounded-3xl bg-gradient-to-br from-zinc-900 via-black to-zinc-950 p-10 shadow-2xl">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="text-sm uppercase tracking-[0.2em] text-[#D4AF37]">Luchi</p>
                        <h1 className="text-3xl font-semibold leading-tight text-white md:text-4xl">{t('hero')}</h1>
                        <p className="mt-3 max-w-2xl text-zinc-300">
                            تجربة فاخرة بطابع كلاسيكي — احجز طاولتك، اختر الأصناف، وتابع الفاتورة والحالة مباشرة.
                        </p>
                    </div>
                    <div className="grid gap-3 text-sm text-zinc-300">
                        <Feature icon={<SparklesIcon />} title="اختيار طاولة" desc="كل الطاولات محمية برمز." />
                        <Feature icon={<ShoppingBagIcon />} title="سلة فورية" desc="إجمالي لحظي مع طريقة الدفع." />
                        <Feature icon={<CreditCardIcon />} title="إشعارات" desc="تحديث الحالة مع تنبيه صوتي." />
                    </div>
                </div>
            </section>
        </div>
    );
}

const statusLabels = {
    new: 'جديد',
    preparing: 'قيد التحضير',
    ready: 'جاهز',
    canceled: 'ملغى',
    completed: 'مكتمل',
};
const statusLabel = (v) => statusLabels[v] || v;

function Feature({ icon, title, desc }) {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-zinc-800/80 bg-black/40 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D4AF37]/20 text-[#D4AF37]">{icon}</div>
            <div>
                <p className="font-semibold text-white">{title}</p>
                <p className="text-sm text-zinc-400">{desc}</p>
            </div>
        </div>
    );
}



