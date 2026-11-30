import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { PageRoute } from './types';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/DumraonMapSection';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { AuthPages } from './pages/AuthPages';
import { CheckoutOrdersPage } from './pages/CheckoutOrdersPage';
import { ReservationsPage } from './pages/ReservationsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const AppShell: React.FC = () => {
  const { toast, clearToast } = useApp();
  const [activePage, setActivePage] = useState<PageRoute>('home');
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(clearToast, 3200);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  return (
    <div className="flex min-h-screen flex-col bg-cream-50 text-espresso-900">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activePage === 'home' && <HomePage onNavigate={setActivePage} />}
        {activePage === 'menu' && <MenuPage onOpenCart={() => setCartOpen(true)} />}
        {activePage === 'auth' && <AuthPages onNavigate={setActivePage} />}
        {activePage === 'checkout' && <CheckoutOrdersPage onNavigate={setActivePage} />}
        {activePage === 'reservations' && <ReservationsPage />}
        {activePage === 'admin' && <AdminDashboardPage />}
      </main>

      <Footer onNavigate={setActivePage} />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => setActivePage('checkout')}
      />

      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 rounded-2xl bg-espresso-900 px-4 py-3 text-xs font-bold text-cream-50 shadow-2xl ring-2 ring-saffron-400/60"
        >
          {toast}
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => (
  <AppProvider>
    <AppShell />
  </AppProvider>
);

export default App;
