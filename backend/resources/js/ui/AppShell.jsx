import React, { useEffect } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAppStore } from '../state/useAppStore';
import { useAuthStore } from '../state/useAuthStore';
import { FaFacebookF, FaInstagram, FaPhoneAlt } from 'react-icons/fa';
import logo from '../../images/luchi.jpg';

export default function AppShell() {
    const { t, i18n } = useTranslation();
    const { lang, dir, toggleLang } = useAppStore();
    const { user, clear } = useAuthStore();

    useEffect(() => {
        document.documentElement.dir = dir;
        document.documentElement.lang = lang;
        i18n.changeLanguage(lang);
    }, [dir, lang, i18n]);

    return (
        <div className="min-h-screen bg-black text-white">
            <div
                aria-hidden
                className="pointer-events-none fixed inset-0 z-0 opacity-5"
                style={{
                    backgroundImage: `url(${logo})`,
                    backgroundRepeat: 'repeat',
                    backgroundSize: '320px auto',
                }}
            />
            <header className="fixed top-0 left-0 right-0 z-20 border-b border-zinc-800 bg-zinc-900/80 backdrop-blur">
                <div className="mx-auto flex w-full max-w-screen-xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <Link to="/" className="flex items-center gap-3 text-lg font-semibold text-[#D4AF37]">
                        <img
                            src={logo}
                            alt="Luchi"
                            className="h-12 w-12 rounded-full border-2 border-[#D4AF37] object-cover shadow-[0_0_20px_rgba(212,175,55,0.35)]"
                        />
                        <span>مطعم وكافيه لوتشي</span>
                    </Link>
                    <nav className="flex flex-wrap items-center gap-3 text-sm uppercase tracking-wide">
                        <NavLink
                            to="/"
                            className={({ isActive }) =>
                                `rounded-full px-3 py-1 transition ${isActive ? 'bg-[#D4AF37] text-black' : 'text-zinc-300 hover:text-white'}`
                            }
                        >
                            {t('visitor')}
                        </NavLink>

                        {!user && (
                            <NavLink
                                to="/staff"
                                className={({ isActive }) =>
                                    `rounded-full px-3 py-1 transition ${isActive ? 'bg-[#D4AF37] text-black' : 'text-zinc-300 hover:text-white'}`
                                }
                            >
                                {t('login')}
                            </NavLink>
                        )}

                        {user && (
                            <>
                                {['cashier', 'owner'].includes(user.role) && (
                                    <NavLink
                                        to="/cashier"
                                        className={({ isActive }) =>
                                            `rounded-full px-3 py-1 transition ${
                                                isActive ? 'bg-[#D4AF37] text-black' : 'text-zinc-300 hover:text-white'
                                            }`
                                        }
                                    >
                                        {t('cashier')}
                                    </NavLink>
                                )}
                                {['kitchen', 'owner'].includes(user.role) && (
                                    <NavLink
                                        to="/kitchen"
                                        className={({ isActive }) =>
                                            `rounded-full px-3 py-1 transition ${
                                                isActive ? 'bg-[#D4AF37] text-black' : 'text-zinc-300 hover:text-white'
                                            }`
                                        }
                                    >
                                        {t('kitchen')}
                                    </NavLink>
                                )}
                                {['bar', 'owner'].includes(user.role) && (
                                    <NavLink
                                        to="/bar"
                                        className={({ isActive }) =>
                                            `rounded-full px-3 py-1 transition ${
                                                isActive ? 'bg-[#D4AF37] text-black' : 'text-zinc-300 hover:text-white'
                                            }`
                                        }
                                    >
                                        {t('bar')}
                                    </NavLink>
                                )}
                                {['shisha', 'owner'].includes(user.role) && (
                                    <NavLink
                                        to="/shisha"
                                        className={({ isActive }) =>
                                            `rounded-full px-3 py-1 transition ${
                                                isActive ? 'bg-[#D4AF37] text-black' : 'text-zinc-300 hover:text-white'
                                            }`
                                        }
                                    >
                                        {t('shisha')}
                                    </NavLink>
                                )}
                                {['service', 'owner'].includes(user.role) && (
                                    <NavLink
                                        to="/service"
                                        className={({ isActive }) =>
                                            `rounded-full px-3 py-1 transition ${
                                                isActive ? 'bg-[#D4AF37] text-black' : 'text-zinc-300 hover:text-white'
                                            }`
                                        }
                                    >
                                        {t('service')}
                                    </NavLink>
                                )}
                                {user.role === 'owner' && (
                                    <NavLink
                                        to="/owner"
                                        className={({ isActive }) =>
                                            `rounded-full px-3 py-1 transition ${
                                                isActive ? 'bg-[#D4AF37] text-black' : 'text-zinc-300 hover:text-white'
                                            }`
                                        }
                                    >
                                        {t('owner')}
                                    </NavLink>
                                )}
                            </>
                        )}

                        {user && (
                            <button
                                onClick={clear}
                                className="rounded-full border border-red-500 px-3 py-1 text-xs text-red-300 hover:bg-red-500 hover:text-white"
                            >
                                خروج {user.name}
                            </button>
                        )}
                        <button
                            onClick={toggleLang}
                            className="rounded-full border border-[#D4AF37] px-3 py-1 text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black"
                        >
                            {lang === 'ar' ? 'EN' : 'AR'}
                        </button>
                    </nav>
                </div>
            </header>
            <main className="relative z-10 mx-auto w-full max-w-screen-xl px-4 pt-24 pb-32">
                <Outlet />
            </main>
            <footer className="fixed bottom-0 left-0 right-0 z-10 border-t border-zinc-800 bg-black/80 backdrop-blur">
                <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm text-zinc-400 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-3 text-white">
                        <span className="text-[#D4AF37] font-semibold">مطعم وكافيه لوتشي</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                        <a
                            className="flex items-center gap-2 text-zinc-300 hover:text-[#D4AF37]"
                            href="https://www.facebook.com/luchigaza1"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <FaFacebookF /> Facebook
                        </a>
                        <a
                            className="flex items-center gap-2 text-zinc-300 hover:text-[#D4AF37]"
                            href="https://www.instagram.com/luchigaza"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <FaInstagram /> Instagram
                        </a>
                        <div className="flex items-center gap-2 text-zinc-300">
                            <FaPhoneAlt />
                            <span dir="ltr">+972599854177</span>
                        </div>
                        <div className="flex items-center gap-2 text-zinc-300">
                            <FaPhoneAlt />
                            <span dir="ltr">+972592790004</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
