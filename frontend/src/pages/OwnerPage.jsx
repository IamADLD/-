import React from 'react';

const tiles = [
    { title: 'المبيعات الإجمالية', value: '₪ 184,200', trend: '+8% هذا الشهر' },
    { title: 'متوسط التذكرة', value: '₪ 62', trend: '+3% عن الأسبوع الماضي' },
    { title: 'أكثر الأصناف مبيعاً', value: 'برجر لوتشي · قهوة مختصة', trend: 'تقرير قابل للتصدير' },
    { title: 'حالة الأقسام', value: 'مطبخ · بار · أراكيل', trend: 'حالة مباشرة لكل طلب' },
];

export default function OwnerPage() {
    return (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">لوحة المالك</h2>
            <div className="grid gap-4 md:grid-cols-2">
                {tiles.map((tile) => (
                    <div key={tile.title} className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
                        <p className="font-semibold text-[#D4AF37]">{tile.title}</p>
                        <p className="mt-2 text-2xl text-white">{tile.value}</p>
                        <p className="text-sm text-zinc-400">{tile.trend}</p>
                    </div>
                ))}
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-black/50 p-5 text-sm text-zinc-300">
                سجل نشاط شامل مع فلترة بالتاريخ، المستخدم، القسم، ونوع العملية (خصم، إلغاء، تقرير، تعديل أصناف).
                مع تصدير PDF/Excel وإشعارات صوتية للعمليات الحساسة.
            </div>
        </div>
    );
}
