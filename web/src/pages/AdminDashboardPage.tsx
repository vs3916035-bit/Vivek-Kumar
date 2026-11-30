import React, { useState } from 'react';
import {
  BarChart3,
  ClipboardList,
  Lock,
  LogOut,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AdminMenuPanel } from '../components/admin/AdminMenuPanel';
import {
  AdminOrdersTablesPanel,
  AdminOverviewBillingPanel,
} from '../components/admin/AdminOperationsPanels';
import {
  AdminProfileSettingsPanel,
  AdminStaffCustomersPanel,
} from '../components/admin/AdminPeopleSettingsPanels';
import { StatusBadge } from '../components/BrandAssets';

type AdminTab = 'billing' | 'orders' | 'menu' | 'people' | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const {
    adminSession,
    isAdminUnlocked,
    firebaseActive,
    loginOwnerWithFirebase,
    loginOwnerWithGoogle,
    enterLocalDemoAdmin,
    logoutAdmin,
    profile,
  } = useApp();

  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [demoName, setDemoName] = useState('LAJIJ Owner');
  const [demoEmail, setDemoEmail] = useState('owner@lajijbakkery.in');
  const [demoRole, setDemoRole] = useState<'owner' | 'manager'>('owner');
  const [activeTab, setActiveTab] = useState<AdminTab>('billing');

  if (!isAdminUnlocked || !adminSession) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14">
        <div className="overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-xl">
          <div className="bg-espresso-900 p-6 text-center text-cream-50">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-saffron-500/20 text-saffron-400">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold text-white">
              Owner &amp; Manager Portal
            </h1>
            <p className="mt-1 text-xs text-cream-200/80">
              {profile.name} · Role-Based Access Control (Tenant: {profile.restaurantId})
            </p>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            {firebaseActive ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await loginOwnerWithFirebase(ownerEmail, ownerPassword);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                    Authorized Owner Email
                  </label>
                  <input
                    type="email"
                    required
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    placeholder="owner@lajijbakkery.in"
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                    Firebase Password
                  </label>
                  <input
                    type="password"
                    required
                    value={ownerPassword}
                    onChange={(e) => setOwnerPassword(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-saffron-500 py-3 text-sm font-bold text-white shadow-md hover:bg-saffron-600"
                >
                  <ShieldCheck className="h-4 w-4" /> Sign In with Firebase RBAC
                </button>
                <button
                  type="button"
                  onClick={loginOwnerWithGoogle}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-cream-300 bg-white py-2.5 text-xs font-bold text-espresso-900 hover:bg-cream-100"
                >
                  Continue with Google (Owner Verification)
                </button>
              </form>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  enterLocalDemoAdmin(demoName, demoEmail, demoRole);
                }}
                className="space-y-4"
              >
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
                  <p className="font-bold">Local Demo Mode (No Hardcoded Passwords)</p>
                  <p className="mt-1 leading-relaxed">
                    Firebase Web credentials are not set in <code>.env</code> yet. Enter a local
                    demo role session below to test Admin features. In production, owner login is
                    enforced via Firebase Auth + Firestore <code>members/&#123;uid&#125;</code> RBAC.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                    Display Name
                  </label>
                  <input
                    type="text"
                    required
                    value={demoName}
                    onChange={(e) => setDemoName(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                    Operator Email
                  </label>
                  <input
                    type="email"
                    required
                    value={demoEmail}
                    onChange={(e) => setDemoEmail(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                    RBAC Role
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['owner', 'manager'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setDemoRole(r)}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold capitalize transition ${
                          demoRole === r
                            ? 'border-espresso-900 bg-espresso-900 text-cream-50'
                            : 'border-cream-300 bg-cream-50 text-espresso-800'
                        }`}
                      >
                        <UserCheck className="h-3.5 w-3.5" /> {r}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-saffron-500 py-3 text-sm font-bold text-white shadow-md hover:bg-saffron-600"
                >
                  <ShieldCheck className="h-4 w-4" /> Enter Demo {demoRole.toUpperCase()} Workspace
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'billing', label: 'Analytics & Billing', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'orders', label: 'Orders & Tables', icon: <ClipboardList className="h-4 w-4" /> },
    { id: 'menu', label: 'Menu & AI Import', icon: <UtensilsCrossed className="h-4 w-4" /> },
    { id: 'people', label: 'Staff & Customers', icon: <Users className="h-4 w-4" /> },
    { id: 'settings', label: 'Profile & Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-espresso-900 p-6 text-cream-50 shadow-md">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-saffron-400">
              {profile.name} · Admin Console
            </span>
            <StatusBadge status={adminSession.role.toUpperCase()} />
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Restaurant Operations Dashboard
          </h1>
          <p className="mt-0.5 text-xs text-cream-200/75">
            Signed in as {adminSession.displayName} ({adminSession.email}) · Tenant:{' '}
            {adminSession.restaurantId}
          </p>
        </div>
        <button
          type="button"
          onClick={logoutAdmin}
          className="inline-flex items-center gap-2 rounded-xl border border-cream-200/30 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
        >
          <LogOut className="h-4 w-4" /> Lock Portal
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="no-print mb-6 flex gap-2 overflow-x-auto pb-2">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                active
                  ? 'bg-saffron-500 text-white shadow-sm'
                  : 'border border-cream-300 bg-white text-espresso-900 hover:bg-cream-100'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'billing' && <AdminOverviewBillingPanel />}
      {activeTab === 'orders' && <AdminOrdersTablesPanel />}
      {activeTab === 'menu' && <AdminMenuPanel />}
      {activeTab === 'people' && <AdminStaffCustomersPanel />}
      {activeTab === 'settings' && <AdminProfileSettingsPanel />}
    </div>
  );
};
