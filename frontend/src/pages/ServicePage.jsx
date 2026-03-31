import React from 'react';
import KitchenPage from './KitchenPage';

// شاشة الضيافة تعرض كل الطلبات (مطبخ + بار) مع نفس الأعمدة المتاحة للمطبخ.
export default function ServicePage() {
    return <KitchenPage title="الضيافة" section="service" />;
}
