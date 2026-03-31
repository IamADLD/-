import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import AppShell from './ui/AppShell';
import VisitorPage from './pages/VisitorPage';
import CashierPage from './pages/CashierPage';
import KitchenPage from './pages/KitchenPage';
import BarPage from './pages/BarPage';
import ServicePage from './pages/ServicePage';
import ShishaPage from './pages/ShishaPage';
import OwnerPage from './pages/OwnerPage';
import StaffLogin from './pages/StaffLogin';
import ProtectedSection from './components/ProtectedSection';
import { ToastProvider } from './components/ToastProvider';
import i18n from './i18n';
import './bootstrap';
import '../css/app.css';

const queryClient = new QueryClient();

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <I18nextProvider i18n={i18n}>
                <ToastProvider>
                    <BrowserRouter>
                        <Routes>
                            <Route element={<AppShell />}>
                                <Route index element={<VisitorPage />} />
                                <Route path="staff" element={<StaffLogin />} />
                                <Route
                                    path="cashier"
                                    element={
                                        <ProtectedSection allowedRoles={['cashier', 'owner']}>
                                            <CashierPage />
                                        </ProtectedSection>
                                    }
                                />
                                <Route
                                    path="kitchen"
                                    element={
                                        <ProtectedSection allowedRoles={['kitchen', 'owner']}>
                                            <KitchenPage />
                                        </ProtectedSection>
                                    }
                                />
                                <Route
                                    path="bar"
                                    element={
                                        <ProtectedSection allowedRoles={['bar', 'owner']}>
                                            <BarPage />
                                        </ProtectedSection>
                                    }
                                />
                                <Route
                                    path="shisha"
                                    element={
                                        <ProtectedSection allowedRoles={['shisha', 'owner']}>
                                            <ShishaPage />
                                        </ProtectedSection>
                                    }
                                />
                                <Route
                                    path="service"
                                    element={
                                        <ProtectedSection allowedRoles={['service', 'owner']}>
                                            <ServicePage />
                                        </ProtectedSection>
                                    }
                                />
                                <Route
                                    path="owner"
                                    element={
                                        <ProtectedSection allowedRoles={['owner']}>
                                            <OwnerPage />
                                        </ProtectedSection>
                                    }
                                />
                                <Route path="*" element={<Navigate to="/" replace />} />
                            </Route>
                        </Routes>
                    </BrowserRouter>
                </ToastProvider>
            </I18nextProvider>
        </QueryClientProvider>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
