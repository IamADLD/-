import React, { useState } from 'react';
import { useLogin } from '../api/hooks';
import { useAuthStore } from '../state/useAuthStore';
import { useNavigate } from 'react-router-dom';

export default function StaffLogin() {
    const [form, setForm] = useState({ email: '', password: '', otp: '' });
    const login = useLogin();
    const setAuth = useAuthStore((s) => s.setAuth);
    const navigate = useNavigate();

    const submit = async (e) => {
        e.preventDefault();
        try {
            const { token, user } = await login.mutateAsync(form);
            setAuth(token, user);
            const roleToPath = {
                owner: '/owner',
                cashier: '/cashier',
                kitchen: '/kitchen',
                bar: '/bar',
                service: '/service',
                shisha: '/shisha',
            };
            navigate(roleToPath[user.role] || '/');
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div className="mx-auto max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-xl">
            <h2 className="mb-4 text-xl font-semibold text-white">تسجيل دخول الموظفين</h2>
            <form className="space-y-3" onSubmit={submit}>
                <div>
                    <label className="text-sm text-zinc-400">البريد</label>
                    <input
                        className="mt-1 w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white focus:border-[#D4AF37]"
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        required
                    />
                </div>
                <div>
                    <label className="text-sm text-zinc-400">كلمة المرور</label>
                    <input
                        className="mt-1 w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white focus:border-[#D4AF37]"
                        type="password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        required
                    />
                </div>
                <div>
                    <label className="text-sm text-zinc-400">رمز 2FA (إن وجد)</label>
                    <input
                        className="mt-1 w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-white focus:border-[#D4AF37]"
                        value={form.otp}
                        onChange={(e) => setForm({ ...form, otp: e.target.value })}
                    />
                </div>
                <button
                    type="submit"
                    disabled={login.isLoading}
                    className="w-full rounded-lg bg-[#D4AF37] px-4 py-2 font-semibold text-black transition hover:-translate-y-0.5 disabled:opacity-60"
                >
                    دخول
                </button>
                {login.isError && (
                    <p className="text-sm text-red-400">بيانات الدخول أو رمز التحقق غير صحيح.</p>
                )}
            </form>
        </div>
    );
}
