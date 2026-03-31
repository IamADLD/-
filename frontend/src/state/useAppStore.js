import { create } from 'zustand';

export const useAppStore = create((set) => ({
    dir: 'rtl',
    lang: 'ar',
    toggleLang: () =>
        set((state) => {
            const lang = state.lang === 'ar' ? 'en' : 'ar';
            return { lang, dir: lang === 'ar' ? 'rtl' : 'ltr' };
        }),
}));
