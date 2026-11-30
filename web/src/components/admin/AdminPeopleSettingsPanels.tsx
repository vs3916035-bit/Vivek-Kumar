import React, { useState } from 'react';
import {
  Award,
  Database,
  ImagePlus,
  Mail,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEFAULT_RESTAURANT_ID } from '../../data/seedData';
import { CustomerUser, RestaurantProfile, StaffMember, StaffRole } from '../../types';
import { formatInr, LajijLogo, StatusBadge } from '../BrandAssets';

export const AdminStaffCustomersPanel: React.FC = () => {
  const {
    profile,
    staff,
    customers,
    contactMessages,
    saveStaffMember,
    deleteStaffMember,
    updateCustomerLoyalty,
    markContactReplied,
  } = useApp();

  const [newStaff, setNewStaff] = useState<Omit<StaffMember, 'id'>>({
    restaurantId: profile.restaurantId || DEFAULT_RESTAURANT_ID,
    name: '',
    role: 'Waiter',
    phone: '',
    shift: 'Full Day',
    assignedTables: 'T1, T2',
    active: true,
    salaryMonthly: 14500,
    joinedDate: new Date().toISOString().split('T')[0],
  });
  const [customerSearch, setCustomerSearch] = useState('');

  const filteredCustomers = customers.filter(
    (c) =>
      c.displayName.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.email.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.phone.includes(customerSearch)
  );

  const nextTier = (tier: CustomerUser['loyaltyTier']): CustomerUser['loyaltyTier'] => {
    const order: CustomerUser['loyaltyTier'][] = ['Bronze', 'Silver', 'Gold', 'Royal'];
    return order[(order.indexOf(tier) + 1) % order.length];
  };

  return (
    <div className="space-y-6">
      {/* Employee & Waiter Management */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
        <h3 className="flex items-center gap-2 font-display text-xl font-bold text-espresso-900">
          <UserCheck className="h-5 w-5 text-saffron-600" />
          Waiter &amp; Employee Management ({staff.length})
        </h3>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newStaff.name.trim()) return;
            await saveStaffMember({ id: '', ...newStaff });
            setNewStaff({
              ...newStaff,
              name: '',
              phone: '',
            });
          }}
          className="mt-4 grid gap-2.5 rounded-2xl border border-cream-200 bg-cream-50 p-4 sm:grid-cols-6"
        >
          <input
            type="text"
            required
            placeholder="Staff Name"
            value={newStaff.name}
            onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
            className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs sm:col-span-2"
          />
          <select
            value={newStaff.role}
            onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value as StaffRole })}
            className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs"
          >
            {(['Waiter', 'Head Chef', 'Pastry Baker', 'Cashier', 'Delivery'] as const).map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <input
            type="tel"
            placeholder="Phone"
            value={newStaff.phone}
            onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
            className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Tables / Station"
            value={newStaff.assignedTables}
            onChange={(e) => setNewStaff({ ...newStaff, assignedTables: e.target.value })}
            className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-saffron-500 px-3 py-2 text-xs font-bold text-white hover:bg-saffron-600"
          >
            <Plus className="h-4 w-4" /> Add Staff
          </button>
        </form>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {staff.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-cream-200 bg-cream-50 p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-espresso-900">{member.name}</span>
                  <span className="rounded-full bg-espresso-900 px-2 py-0.5 text-[10px] font-bold text-cream-50">
                    {member.role}
                  </span>
                </div>
                <p className="mt-1 text-xs text-espresso-700">
                  {member.shift} · {member.assignedTables} · {formatInr(member.salaryMonthly)}/mo
                </p>
                <p className="text-[11px] text-espresso-700/75">{member.phone}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => saveStaffMember({ ...member, active: !member.active })}
                >
                  <StatusBadge status={member.active ? 'Active' : 'Inactive'} />
                </button>
                <button
                  type="button"
                  onClick={() => deleteStaffMember(member.id)}
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-700 hover:bg-rose-50"
                  aria-label={`Remove ${member.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Database & Loyalty Management */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 font-display text-xl font-bold text-espresso-900">
            <Users className="h-5 w-5 text-saffron-600" />
            Customer Database &amp; Loyalty Rewards ({customers.length})
          </h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-espresso-700/60" />
            <input
              type="search"
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              placeholder="Search customers..."
              className="rounded-xl border border-cream-300 bg-cream-50 py-1.5 pl-8 pr-3 text-xs"
            />
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {filteredCustomers.map((c) => (
            <div
              key={c.uid}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-200 bg-cream-50 p-4"
            >
              <div>
                <p className="font-bold text-espresso-900">{c.displayName}</p>
                <p className="text-xs text-espresso-700">
                  {c.email} · {c.phone} · {c.totalOrders} orders ({formatInr(c.totalSpent)})
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateCustomerLoyalty(c.uid, 0, nextTier(c.loyaltyTier))}
                  className="inline-flex items-center gap-1 rounded-full bg-saffron-400/20 px-3 py-1 text-xs font-bold text-saffron-700"
                >
                  <Award className="h-3.5 w-3.5" /> {c.loyaltyTier}
                </button>
                <span className="font-mono text-xs font-bold text-espresso-900">
                  {c.loyaltyPoints} pts
                </span>
                <button
                  type="button"
                  onClick={() => updateCustomerLoyalty(c.uid, 50, c.loyaltyTier)}
                  className="rounded-lg border border-cream-300 bg-white px-2.5 py-1 text-xs font-bold hover:bg-emerald-50"
                >
                  +50 pts
                </button>
                <button
                  type="button"
                  onClick={() => updateCustomerLoyalty(c.uid, -50, c.loyaltyTier)}
                  className="rounded-lg border border-cream-300 bg-white px-2.5 py-1 text-xs font-bold hover:bg-rose-50"
                >
                  -50 pts
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Inquiries */}
      {contactMessages.length > 0 && (
        <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-display text-xl font-bold text-espresso-900">
            <Mail className="h-5 w-5 text-saffron-600" />
            Customer Contact Inquiries ({contactMessages.length})
          </h3>
          <div className="mt-4 space-y-2.5">
            {contactMessages.map((msg) => (
              <div
                key={msg.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-cream-200 bg-cream-50 p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-espresso-900">{msg.subject}</span>
                    <StatusBadge status={msg.status} />
                  </div>
                  <p className="mt-1 text-xs text-espresso-800">{msg.message}</p>
                  <p className="mt-1 text-[11px] text-espresso-700">
                    From: {msg.senderName} ({msg.senderPhone || msg.senderEmail})
                  </p>
                </div>
                {msg.status === 'New' && (
                  <button
                    type="button"
                    onClick={() => markContactReplied(msg.id)}
                    className="rounded-xl bg-espresso-900 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Mark Replied
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminProfileSettingsPanel: React.FC = () => {
  const { profile, updateProfile, firebaseActive, resetDemoData, clearDemoCatalog } = useApp();
  const [draft, setDraft] = useState<RestaurantProfile>(profile);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await updateProfile(draft);
        }}
        className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm"
      >
        <h3 className="flex items-center gap-2 font-display text-xl font-bold text-espresso-900">
          <Settings className="h-5 w-5 text-saffron-600" />
          Restaurant Profile, Logo &amp; Multi-Tenant Settings
        </h3>

        <div className="mt-5 flex flex-wrap items-center gap-4 rounded-2xl border border-cream-200 bg-cream-50 p-4">
          <LajijLogo logoDataUrl={draft.logoDataUrl} size="lg" />
          <div>
            <p className="text-sm font-bold text-espresso-900">Restaurant Brand Logo</p>
            <p className="text-xs text-espresso-700">
              Upload a PNG or JPG logo to update the navbar, footer, and tax invoices.
            </p>
          </div>
          <label className="ml-auto inline-flex cursor-pointer items-center gap-2 rounded-xl bg-espresso-900 px-4 py-2 text-xs font-bold text-white hover:bg-saffron-500">
            <ImagePlus className="h-4 w-4" /> Upload Logo
            <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
          </label>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
              Restaurant Tenant ID
            </label>
            <input
              type="text"
              value={draft.restaurantId}
              onChange={(e) => setDraft({ ...draft, restaurantId: e.target.value })}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
              GSTIN Number
            </label>
            <input
              type="text"
              value={draft.gstNumber}
              onChange={(e) => setDraft({ ...draft, gstNumber: e.target.value })}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
              Restaurant Name
            </label>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
              Hindi Name
            </label>
            <input
              type="text"
              value={draft.hindiName}
              onChange={(e) => setDraft({ ...draft, hindiName: e.target.value })}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
              Location Address
            </label>
            <input
              type="text"
              value={draft.address}
              onChange={(e) => setDraft({ ...draft, address: e.target.value })}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">Phone</label>
            <input
              type="text"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
              Opening Hours
            </label>
            <input
              type="text"
              value={draft.openingHours}
              onChange={(e) => setDraft({ ...draft, openingHours: e.target.value })}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
              GST Rate (%)
            </label>
            <input
              type="number"
              value={draft.taxRatePercent}
              onChange={(e) => setDraft({ ...draft, taxRatePercent: Number(e.target.value) })}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 font-mono text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
              Delivery Fee (₹)
            </label>
            <input
              type="number"
              value={draft.deliveryFee}
              onChange={(e) => setDraft({ ...draft, deliveryFee: Number(e.target.value) })}
              className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 font-mono text-sm"
            />
          </div>
        </div>

        {/* Storefront & Future Integrations Readiness */}
        <div className="mt-6 space-y-2.5 border-t border-cream-200 pt-5">
          <p className="text-xs font-bold uppercase text-espresso-700">
            Storefront Controls &amp; Server Integration Hooks
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {(
              [
                ['acceptingOnlineOrders', 'Accept Online Orders (Live)'],
                ['acceptingReservations', 'Accept Table Reservations (Live)'],
                ['smsNotificationsReady', 'SMS Alerts (Awaiting Server Twilio/MSG91 Key)'],
                ['onlinePaymentsReady', 'UPI/Card Gateway (Awaiting Razorpay Secret)'],
                ['qrOrderingReady', 'Table QR Ordering Hook (Awaiting QR Setup)'],
                ['autoWaiterAssignReady', 'Auto-Waiter Assignment (Server Rules)'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-xs font-semibold text-espresso-900"
              >
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={draft[key]}
                  onChange={(e) => setDraft({ ...draft, [key]: e.target.checked })}
                  className="h-4 w-4 accent-saffron-600"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-espresso-700">
            Database:{' '}
            {firebaseActive
              ? `Firestore (restaurants/${draft.restaurantId})`
              : `Local Demo Mode (restaurants/${draft.restaurantId})`}
          </span>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-saffron-500 px-6 py-2.5 text-xs font-bold text-white hover:bg-saffron-600"
          >
            <Save className="h-4 w-4" /> Save All Settings
          </button>
        </div>
      </form>

      {/* Demo Data Management */}
      <div className="rounded-3xl border border-amber-300 bg-amber-50/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h4 className="flex items-center gap-2 font-display text-lg font-bold text-espresso-900">
              <Database className="h-5 w-5 text-saffron-600" />
              Sample Demo Data Controls
            </h4>
            <p className="mt-1 text-xs text-espresso-700">
              Reset the Dumraon demo catalog or clear demo dishes before importing your production menu.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={clearDemoCatalog}
              className="rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-800 hover:bg-rose-50"
            >
              Clear Demo Dishes
            </button>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 rounded-xl bg-espresso-900 px-4 py-2 text-xs font-bold text-white hover:bg-saffron-500"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Reset Demo Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
