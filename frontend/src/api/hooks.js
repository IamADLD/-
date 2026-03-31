import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from './client';
import { useAuthStore } from '../state/useAuthStore';

export const useLogin = () =>
    useMutation({
        mutationFn: async (payload) => {
            const { data } = await api.post('/auth/login', payload);
            return data;
        },
    });

export const useMe = () =>
    useQuery({
        queryKey: ['me'],
        queryFn: async () => {
            const { data } = await api.get('/auth/me');
            return data;
        },
        staleTime: 5 * 60 * 1000,
    });

export const useTables = () =>
    useQuery({
        queryKey: ['tables'],
        enabled: !!useAuthStore.getState().token,
        queryFn: async () => {
            const { data } = await api.get('/tables');
            return data;
        },
    });

export const usePublicTables = () =>
    useQuery({
        queryKey: ['tables-public'],
        queryFn: async () => {
            const { data } = await api.get('/tables/public');
            return data;
        },
    });

export const useUpsertTable = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            if (id) {
                const { data } = await api.patch(`/tables/${id}`, payload);
                return data;
            }
            const { data } = await api.post('/tables', payload);
            return data;
        },
        onSuccess: () => qc.invalidateQueries(['tables']),
    });
};

export const useDeleteTable = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (id) => api.delete(`/tables/${id}`),
        onSuccess: () => qc.invalidateQueries(['tables']),
    });
};

export const useMenus = () =>
    useQuery({
        queryKey: ['menus'],
        enabled: !!useAuthStore.getState().token,
        queryFn: async () => {
            const { data } = await api.get('/menus');
            return data;
        },
    });

export const usePublicMenus = () =>
    useQuery({
        queryKey: ['menus-public'],
        queryFn: async () => {
            const { data } = await api.get('/menus/public');
            return data;
        },
    });

export const useUpsertMenu = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            if (id) {
                const { data } = await api.patch(`/menus/${id}`, payload);
                return data;
            }
            const { data } = await api.post('/menus', payload);
            return data;
        },
        onSuccess: () => qc.invalidateQueries(['menus']),
    });
};

export const useDeleteMenu = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (id) => api.delete(`/menus/${id}`),
        onSuccess: () => qc.invalidateQueries(['menus']),
    });
};

export const useUpsertItem = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            const formData = new FormData();
            Object.entries(payload).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    formData.append(key, value);
                }
            });
            if (id) {
                const { data } = await api.patch(`/items/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
                return data;
            }
            const { data } = await api.post('/items', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            return data;
        },
        onSuccess: () => qc.invalidateQueries(['menus']),
    });
};

export const useDeleteItem = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (id) => api.delete(`/items/${id}`),
        onSuccess: () => qc.invalidateQueries(['menus']),
    });
};

export const useOrders = (params = {}, options = {}) =>
    useQuery({
        queryKey: ['orders', params],
        enabled: !!useAuthStore.getState().token,
        queryFn: async () => {
            const { data } = await api.get('/orders', { params });
            return data;
        },
        ...options,
    });

export const useCreateOrder = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (payload) => {
            const { data } = await api.post('/orders', payload);
            return data;
        },
        onSuccess: () => {
            qc.invalidateQueries(['orders']);
        },
    });
};

export const useCreatePublicOrder = () =>
    useMutation({
        mutationFn: async (payload) => {
            const { data } = await api.post('/orders/public', payload);
            return data;
        },
    });

export const usePublicOrderStatus = (params) =>
    useQuery({
        queryKey: ['public-order-status', params],
        enabled: !!params?.table_number && !!params?.passcode,
        queryFn: async () => {
            const { data } = await api.get('/orders/public/status', { params });
            return data;
        },
        refetchInterval: 10000, // تحديث كل 10 ثوانٍ للزائر
    });

export const usePublicRateOrder = () =>
    useMutation({
        mutationFn: async (payload) => {
            const { data } = await api.post('/orders/public/rate', payload);
            return data;
        },
    });

export const useUpdateOrder = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            const { data } = await api.patch(`/orders/${id}`, payload);
            return data;
        },
        onSuccess: () => qc.invalidateQueries(['orders']),
    });
};

export const useDeleteOrder = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (id) => api.delete(`/orders/${id}`),
        onSuccess: () => qc.invalidateQueries(['orders']),
    });
};

export const useActivities = (params) =>
    useQuery({
        queryKey: ['activities', params],
        enabled: !!useAuthStore.getState().token,
        queryFn: async () => {
            const { data } = await api.get('/activities', { params });
            return data;
        },
    });

export const useEmployees = () =>
    useQuery({
        queryKey: ['employees'],
        enabled: !!useAuthStore.getState().token,
        queryFn: async () => {
            const { data } = await api.get('/employees');
            return data;
        },
    });

export const useUpsertEmployee = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            if (id) {
                const { data } = await api.patch(`/employees/${id}`, payload);
                return data;
            }
            const { data } = await api.post('/employees', payload);
            return data;
        },
        onSuccess: () => qc.invalidateQueries(['employees']),
    });
};

export const useDeleteEmployee = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (id) => api.delete(`/employees/${id}`),
        onSuccess: () => qc.invalidateQueries(['employees']),
    });
};

export const usePurchases = () =>
    useQuery({
        queryKey: ['purchases'],
        enabled: !!useAuthStore.getState().token,
        queryFn: async () => {
            const { data } = await api.get('/purchases');
            return data;
        },
    });

export const useUpsertPurchase = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, ...payload }) => {
            if (id) {
                const { data } = await api.patch(`/purchases/${id}`, payload);
                return data;
            }
            const { data } = await api.post('/purchases', payload);
            return data;
        },
        onSuccess: () => qc.invalidateQueries(['purchases']),
    });
};

export const useDeletePurchase = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (id) => api.delete(`/purchases/${id}`),
        onSuccess: () => qc.invalidateQueries(['purchases']),
    });
};
