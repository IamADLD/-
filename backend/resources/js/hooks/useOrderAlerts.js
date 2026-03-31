import { useEffect, useRef } from 'react';
import { useOrders } from '../api/hooks';

// Simple polling-based notifications without external push service.
export function useOrderAlerts(sectionFilter) {
    const lastIdRef = useRef(null);
    const params = sectionFilter ? { section: sectionFilter } : {};
    const orders = useOrders(params, { refetchInterval: 5000, refetchOnWindowFocus: false });

    useEffect(() => {
        if (!orders.data?.data) return;
        const list = orders.data.data;
        const first = list.find((o) => !sectionFilter || o.section === sectionFilter || o.section === 'mixed');
        if (!first) return;

        if (lastIdRef.current === null) {
            lastIdRef.current = first.id;
            return;
        }
        if (first.id !== lastIdRef.current) {
            lastIdRef.current = first.id;
            triggerLocalNotification(first);
        }
    }, [orders.data, sectionFilter]);
}

function triggerLocalNotification(order) {
    const title = `طلب جديد #${order.id}`;
    const body = `القسم: ${order.section} · إجمالي: ${order.total ?? ''}`;

    if ('Notification' in window) {
        if (Notification.permission === 'granted') {
            new Notification(title, { body });
        } else if (Notification.permission === 'default') {
            Notification.requestPermission().then((perm) => {
                if (perm === 'granted') new Notification(title, { body });
            });
        }
    }
    playBeep();
}

function playBeep() {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 880;
        gain.gain.value = 0.08;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
        osc.onended = () => ctx.close();
    } catch (e) {
        // ignore audio errors
    }
}
