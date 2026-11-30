import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  KeyRound,
  LogIn,
  LogOut,
  Phone,
  Receipt,
  RefreshCw,
  Save,
  ShieldCheck,
  Smartphone,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageRoute } from '../types';
import { formatInr, StatusBadge } from '../components/BrandAssets';

interface AuthPagesProps {
  onNavigate: (page: PageRoute) => void;
}

type AuthTab = 'phone' | 'register' | 'email';

export const AuthPages: React.FC<AuthPagesProps> = ({ onNavigate }) => {
  const {
    currentUser,
    orders,
    firebaseActive,
    registerCustomer,
    loginCustomer,
    sendPhoneOtp,
    verifyPhoneOtp,
    loginWithGoogle,
    logoutCustomer,
    updateCustomerProfile,
    reorderPastOrder,
    cancelMyOrder,
  } = useApp();

  const [tab, setTab] = useState<AuthTab>('phone');

  // Phone OTP Login state
  const [phoneInput, setPhoneInput] = useState('');
  const [phoneGuestName, setPhoneGuestName] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSentTo, setOtpSentTo] = useState<string | null>(null);
  const [demoOtpCode, setDemoOtpCode] = useState<string | null>(null);
  const [sendingOtp, setSendingOtp] = useState(false);

  // Email Login / Sign Up state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [address, setAddress] = useState('SH 79, Dumraon, Bihar 802136');
  const [password, setPassword] = useState('');

  // Editable signed-in profile fields
  const [editName, setEditName] = useState(currentUser?.displayName ?? '');
  const [editPhone, setEditPhone] = useState(currentUser?.phone ?? '');
  const [editAddress, setEditAddress] = useState(currentUser?.address ?? '');

  useEffect(() => {
    if (currentUser) {
      setEditName(currentUser.displayName);
      setEditPhone(currentUser.phone);
      setEditAddress(currentUser.address);
    }
  }, [currentUser]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingOtp(true);
    try {
      const res = await sendPhoneOtp(phoneInput, 'lajij-recaptcha-container');
      if (res.ok) {
        setOtpSentTo(res.normalizedPhone);
        setDemoOtpCode(res.demoCode ?? null);
      }
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await verifyPhoneOtp({
      rawPhone: phoneInput,
      otp: otpInput,
      name: phoneGuestName,
      address,
    });
    if (ok) {
      setOtpSentTo(null);
      setDemoOtpCode(null);
      setOtpInput('');
      onNavigate('menu');
    }
  };

  const handleEmailOrRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'email') {
      const ok = await loginCustomer(email, password);
      if (ok) onNavigate('menu');
    } else {
      const ok = await registerCustomer({
        name,
        email,
        phone: regPhone,
        address,
        password,
      });
      if (ok) onNavigate('menu');
    }
  };

  if (currentUser) {
    const myOrders = orders.filter(
      (o) =>
        o.userId === currentUser.uid ||
        (currentUser.phone && o.customerPhone === currentUser.phone) ||
        o.customerName === currentUser.displayName
    );

    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-md">
          <div className="bg-espresso-900 px-6 py-8 text-cream-50 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron-500/20 px-3 py-1 text-xs font-bold text-saffron-400">
                  <Award className="h-3.5 w-3.5" /> {currentUser.loyaltyTier} Loyalty Member
                </span>
                <h1 className="mt-2 font-display text-3xl font-bold text-white">
                  {currentUser.displayName}
                </h1>
                <p className="text-sm text-cream-200/80">
                  {currentUser.phone || currentUser.email}
                  {currentUser.phone && currentUser.email ? ` · ${currentUser.email}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={logoutCustomer}
                className="inline-flex items-center gap-2 rounded-xl border border-cream-200/30 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-espresso-800/80 p-3.5">
                <p className="text-xs text-cream-200/75">Loyalty Points</p>
                <p className="mt-1 font-mono text-xl font-bold text-saffron-400">
                  {currentUser.loyaltyPoints} pts
                </p>
              </div>
              <div className="rounded-2xl bg-espresso-800/80 p-3.5">
                <p className="text-xs text-cream-200/75">Total Orders</p>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {currentUser.totalOrders}
                </p>
              </div>
              <div className="rounded-2xl bg-espresso-800/80 p-3.5">
                <p className="text-xs text-cream-200/75">Lifetime Spend</p>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {formatInr(currentUser.totalSpent)}
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await updateCustomerProfile(editName, editPhone, editAddress);
            }}
            className="space-y-4 p-6 sm:p-8"
          >
            <h2 className="font-display text-xl font-bold text-espresso-900">
              Customer Profile &amp; Delivery Details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                  Default Delivery Address (Dumraon)
                </label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
            <div className="flex flex-wrap justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="rounded-xl border border-cream-300 px-4 py-2.5 text-xs font-bold text-espresso-900 hover:bg-cream-100"
              >
                Order Fresh Food
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-saffron-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-saffron-600"
              >
                <Save className="h-4 w-4" /> Save Profile
              </button>
            </div>
          </form>
        </div>

        {/* Embedded Order History on Profile */}
        <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-espresso-900">
              <Receipt className="h-5 w-5 text-saffron-600" /> My Order History ({myOrders.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('checkout')}
              className="text-xs font-bold text-saffron-600 hover:underline"
            >
              Go to Checkout
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {myOrders.length === 0 ? (
              <p className="py-6 text-center text-sm text-espresso-700">
                You haven&apos;t placed an order on this account yet.
              </p>
            ) : (
              myOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-200 bg-cream-50 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-espresso-900">
                        {ord.invoiceNumber}
                      </span>
                      <StatusBadge status={ord.status} />
                      <StatusBadge status={ord.paymentStatus} />
                    </div>
                    <p className="mt-1 text-xs text-espresso-800">{ord.itemsSummary}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-saffron-600">
                      {formatInr(ord.totalAmount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        reorderPastOrder(ord);
                        onNavigate('checkout');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-cream-300 bg-white px-2.5 py-1 text-xs font-bold text-espresso-900 hover:bg-cream-100"
                    >
                      <RefreshCw className="h-3 w-3" /> Reorder
                    </button>
                    {ord.status === 'Placed' && (
                      <button
                        type="button"
                        onClick={() => cancelMyOrder(ord.id)}
                        className="rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800 hover:bg-rose-200"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <div id="lajij-recaptcha-container" />
      <div className="overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-lg">
        {/* Three-tab Auth Header: Phone OTP right next to Sign Up */}
        <div className="grid grid-cols-3 border-b border-cream-200 bg-cream-100/70">
          <button
            type="button"
            onClick={() => setTab('phone')}
            className={`flex flex-col items-center justify-center gap-0.5 py-3.5 text-xs font-bold transition sm:text-sm ${
              tab === 'phone'
                ? 'bg-white text-saffron-600 shadow-sm'
                : 'text-espresso-700 hover:text-espresso-900'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Smartphone className="h-4 w-4" /> Phone OTP
            </span>
            <span className="text-[10px] font-semibold text-emerald-700">फ़ोन नंबर लॉगिन</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`flex flex-col items-center justify-center gap-0.5 py-3.5 text-xs font-bold transition sm:text-sm ${
              tab === 'register'
                ? 'bg-white text-espresso-900 shadow-sm'
                : 'text-espresso-700 hover:text-espresso-900'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <UserPlus className="h-4 w-4" /> Sign Up
            </span>
            <span className="text-[10px] font-medium text-espresso-700/75">नया खाता</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('email')}
            className={`flex flex-col items-center justify-center gap-0.5 py-3.5 text-xs font-bold transition sm:text-sm ${
              tab === 'email'
                ? 'bg-white text-espresso-900 shadow-sm'
                : 'text-espresso-700 hover:text-espresso-900'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <LogIn className="h-4 w-4" /> Email Login
            </span>
            <span className="text-[10px] font-medium text-espresso-700/75">ईमेल लॉगिन</span>
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <div className="mb-5 text-center">
            <h1 className="font-display text-2xl font-bold text-espresso-900">
              {tab === 'phone'
                ? 'Quick Login with Mobile Number'
                : tab === 'register'
                  ? 'Create Your LAJIJ BAKKERY Account'
                  : 'Sign In with Email'}
            </h1>
            <p className="mt-1 text-xs text-espresso-700">
              {tab === 'phone'
                ? 'बिना ईमेल के सिर्फ अपने मोबाइल नंबर और OTP से तुरंत लॉगिन करें।'
                : 'Earn loyalty points on every Dumraon order & track table bookings.'}
            </p>
          </div>

          {tab === 'phone' ? (
            !otpSentTo ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                    Mobile Number (मोबाइल नंबर) *
                  </label>
                  <div className="flex items-center overflow-hidden rounded-xl border border-cream-300 bg-cream-50 focus-within:border-saffron-500">
                    <span className="border-r border-cream-300 bg-cream-100 px-3 py-2.5 font-mono text-sm font-bold text-espresso-800">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="98350 11223"
                      className="w-full bg-transparent px-3.5 py-2.5 font-mono text-sm text-espresso-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                    Your Name (आपका नाम — नए ग्राहकों के लिए)
                  </label>
                  <input
                    type="text"
                    value={phoneGuestName}
                    onChange={(e) => setPhoneGuestName(e.target.value)}
                    placeholder="e.g. Rajesh Kumar"
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-saffron-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sendingOtp}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-saffron-500 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-saffron-600 disabled:opacity-60"
                >
                  <Phone className="h-4 w-4" />
                  {sendingOtp ? 'Sending OTP...' : 'Send OTP / Continue'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="rounded-2xl border border-cream-200 bg-cream-50 p-3.5 text-xs text-espresso-800">
                  <p>
                    Verifying mobile: <strong className="font-mono">{otpSentTo}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSentTo(null);
                      setDemoOtpCode(null);
                      setOtpInput('');
                    }}
                    className="mt-1 font-bold text-saffron-600 hover:underline"
                  >
                    Change phone number
                  </button>
                </div>

                {demoOtpCode && (
                  <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
                    <p className="font-bold">
                      Local Demo OTP Mode (No real SMS sent — Firebase .env not configured)
                    </p>
                    <p className="mt-1">
                      Enter demo verification code:{' '}
                      <span className="rounded bg-white px-2 py-0.5 font-mono text-sm font-bold text-espresso-900 ring-1 ring-amber-300">
                        {demoOtpCode}
                      </span>
                    </p>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                    6-Digit OTP Code *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-center font-mono text-lg font-bold tracking-widest focus:border-saffron-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-espresso-900 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-saffron-500"
                >
                  <KeyRound className="h-4 w-4" /> Verify OTP &amp; Sign In
                </button>
              </form>
            )
          ) : (
            <form onSubmit={handleEmailOrRegisterSubmit} className="space-y-4">
              {tab === 'register' && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                      Full Name (पूरा नाम) *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aarav Kumar"
                      className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-saffron-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                      Mobile Number (मोबाइल नंबर) *
                    </label>
                    <div className="flex items-center overflow-hidden rounded-xl border border-cream-300 bg-cream-50 focus-within:border-saffron-500">
                      <span className="border-r border-cream-300 bg-cream-100 px-3 py-2.5 font-mono text-sm font-bold text-espresso-800">
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="98350 11223"
                        className="w-full bg-transparent px-3.5 py-2.5 font-mono text-sm focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                  {tab === 'register' ? 'Email Address (Optional if using Phone)' : 'Email Address *'}
                </label>
                <input
                  type="email"
                  required={tab === 'email'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-saffron-500 focus:outline-none"
                />
              </div>

              {tab === 'register' && (
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                    Delivery Address (Dumraon)
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-saffron-500 focus:outline-none"
                  />
                </div>
              )}

              {(tab === 'email' || email.trim().length > 0) && (
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                    Password *
                  </label>
                  <input
                    type="password"
                    required={tab === 'email' || email.trim().length > 0}
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm focus:border-saffron-500 focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-saffron-500 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-saffron-600"
              >
                {tab === 'email' ? 'Sign In with Email' : 'Create Customer Account'}
              </button>
            </form>
          )}

          <div className="relative my-4 flex items-center">
            <div className="flex-grow border-t border-cream-200" />
            <span className="mx-3 text-[11px] font-bold uppercase text-espresso-700/60">or</span>
            <div className="flex-grow border-t border-cream-200" />
          </div>

          <button
            type="button"
            onClick={async () => {
              const ok = await loginWithGoogle();
              if (ok) onNavigate('menu');
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-cream-300 bg-white py-2.5 text-xs font-bold text-espresso-900 transition hover:bg-cream-100"
          >
            <ShieldCheck className="h-4 w-4 text-saffron-600" />
            Continue with Google (Firebase Auth)
          </button>

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-cream-100 p-3 text-[11px] text-espresso-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-saffron-600" />
            <span>
              {firebaseActive
                ? 'Firebase Phone OTP & Email Authentication are active.'
                : 'Local Demo Mode active: Phone OTP preview & registration work locally; add Firebase Web credentials in .env to send live SMS OTPs.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
