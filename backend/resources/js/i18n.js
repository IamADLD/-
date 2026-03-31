import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
    en: {
        translation: {
            visitor: 'Visitor',
            cashier: 'Cashier',
            kitchen: 'Kitchen',
            bar: 'Bar',
            service: 'Service',
            shisha: 'Shisha',
            owner: 'Owner',
            login: 'Login',
            hero: 'Luchi Restaurant & Cafe',
            cta: 'Start order',
        },
    },
    ar: {
        translation: {
            visitor: 'الزائر',
            cashier: 'الكاشير',
            kitchen: 'المطبخ',
            bar: 'البار',
            service: 'الضيافة',
            shisha: 'الأراكيل',
            owner: 'المالك',
            login: 'تسجيل الدخول',
            hero: 'مطعم وكافيه لوتشي',
            cta: 'ابدأ الطلب',
        },
    },
};

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        fallbackLng: 'ar',
        interpolation: { escapeValue: false },
        detection: {
            order: ['querystring', 'localStorage', 'navigator'],
            caches: ['localStorage'],
        },
    });

export default i18n;
