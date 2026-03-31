import React, { createContext, useContext, useMemo, useState } from 'react';
import clsx from 'clsx';

const ToastContext = createContext({ addToast: () => {} });

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = ({ type = 'info', message }) => {
        if (!message) return;
        const id = Date.now();
        setToasts((prev) => [...prev, { id, type, message }]);
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
    };

    const value = useMemo(() => ({ addToast }), []);

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div className="pointer-events-none fixed left-4 bottom-4 z-50 space-y-2">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={clsx(
                            'min-w-[220px] rounded-lg px-4 py-3 text-sm shadow-lg backdrop-blur',
                            t.type === 'success' && 'bg-green-500/20 text-green-100 border border-green-600/50',
                            t.type === 'error' && 'bg-red-500/20 text-red-100 border border-red-600/50',
                            t.type === 'info' && 'bg-zinc-800/80 text-zinc-100 border border-zinc-700'
                        )}
                    >
                        {t.message}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}
