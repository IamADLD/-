import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../state/useAuthStore';

export default function ProtectedSection({ allowedRoles = [], children }) {
    const { user } = useAuthStore();
    if (!user) return <Navigate to="/staff" replace />;
    if (allowedRoles.length && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
    return children;
}
