import React, { useState } from 'react';
import {
  CalendarClock,
  Lock,
  Menu,
  ShoppingBag,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageRoute } from '../types';
import { LajijLogo } from './BrandAssets';

interface NavbarProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activePage, onNavigate, onOpenCart }) => {
  const { profile, cart, currentUser, isAdminUnlocked } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const totalCartItems = cart.reduce((acc, c) => acc + c.quantity, 0);

  const navLinks: Array<{ id: PageRoute; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Home', icon: null },
    { id: 'menu', label: 'Menu', icon: <UtensilsCrossed className="h-4 w-4" /> },
    { id: 'reservations', label: 'Book Table', icon: <CalendarClock className="h-4 w-4" /> },
    { id: 'checkout', label: 'Orders', icon: null },
    { id: 'admin', label: isAdminUnlocked ? 'Admin Portal' : 'Admin', icon: <Lock className="h-3.5 w-3.5" /> },
  ];

  const handleGo = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-cream-200/80 bg-cream-50/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleGo('home')}
          className="flex items-center gap-3 text-left focus:outline-none"
        >
          <LajijLogo logoDataUrl={profile.logoDataUrl} size="md" />
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-lg font-bold tracking-tight text-espresso-900 sm:text-xl">
                {profile.name}
              </span>
              <span className="hidden text-xs font-semibold text-saffron-600 sm:inline">
                {profile.hindiName}
              </span>
            </div>
            <p className="text-[11px] font-medium text-espresso-700/80">
              Dumraon, Bihar · SH 79
            </p>
          </div>
        </button>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active = activePage === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleGo(link.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-espresso-900 text-cream-50 shadow-sm'
                    : link.id === 'admin'
                      ? 'text-espresso-700 hover:bg-saffron-400/15 hover:text-saffron-700'
                      : 'text-espresso-800 hover:bg-cream-200/70'
                }`}
              >
                {link.icon}
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleGo('auth')}
            className={`hidden items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition sm:inline-flex ${
              activePage === 'auth'
                ? 'border-saffron-500 bg-saffron-500 text-white'
                : 'border-cream-300 bg-white text-espresso-900 hover:border-saffron-400'
            }`}
          >
            <User className="h-4 w-4" />
            <span className="max-w-[130px] truncate">
              {currentUser ? currentUser.displayName.split(' ')[0] : 'Phone / Sign In'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex items-center gap-2 rounded-full bg-saffron-500 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-saffron-600"
            aria-label="Open shopping cart"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {totalCartItems > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-espresso-900 px-1.5 text-xs font-bold text-cream-50">
                {totalCartItems}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cream-300 bg-white text-espresso-900 md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-cream-200 bg-cream-50 px-4 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-1.5">
            {navLinks.map((link) => {
              const active = activePage === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleGo(link.id)}
                  className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-left text-sm font-semibold ${
                    active
                      ? 'bg-espresso-900 text-cream-50'
                      : 'bg-white text-espresso-900 border border-cream-200'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {link.icon}
                    {link.label}
                  </span>
                  {link.id === 'admin' && isAdminUnlocked && (
                    <span className="rounded-full bg-saffron-500 px-2 py-0.5 text-[10px] text-white">
                      Unlocked
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleGo('auth')}
              className="mt-1 flex items-center justify-between rounded-xl border border-saffron-300 bg-saffron-400/10 px-4 py-2.5 text-sm font-semibold text-espresso-900"
            >
              <span className="flex items-center gap-2">
                <User className="h-4 w-4 text-saffron-600" />
                {currentUser ? `Account (${currentUser.displayName})` : 'Customer Login / Register'}
              </span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
