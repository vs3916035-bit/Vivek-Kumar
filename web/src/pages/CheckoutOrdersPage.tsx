import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  MapPin,
  Receipt,
  RefreshCw,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Utensils,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OrderType, PageRoute } from '../types';
import { DemoBadge, formatInr, StatusBadge } from '../components/BrandAssets';

interface CheckoutOrdersPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const CheckoutOrdersPage: React.FC<CheckoutOrdersPageProps> = ({ onNavigate }) => {
  const {
    cart,
    profile,
    currentUser,
    orders,
    placeOrder,
    cancelMyOrder,
    reorderPastOrder,
  } = useApp();

  const [orderType, setOrderType] = useState<OrderType>('Delivery');
  const [customerName, setCustomerName] = useState(currentUser?.displayName ?? '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone ?? '');
  const [deliveryAddress, setDeliveryAddress] = useState(
    currentUser?.address ?? 'SH 79, Dumraon, Bihar 802136'
  );
  const [tableNumber, setTableNumber] = useState('T1');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery / Pay at Counter');
  const [useLoyalty, setUseLoyalty] = useState(false);
  const [notes, setNotes] = useState('');
  const [lastPlacedId, setLastPlacedId] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.displayName);
      setCustomerPhone((prev) => prev || currentUser.phone);
      setDeliveryAddress(currentUser.address || 'SH 79, Dumraon, Bihar 802136');
    }
  }, [currentUser]);

  const subtotal = cart.reduce((acc, c) => acc + c.item.price * c.quantity, 0);
  const taxAmount = Math.round(subtotal * (profile.taxRatePercent / 100));
  const deliveryFee = orderType === 'Delivery' ? profile.deliveryFee : 0;
  const canRedeemPoints = (currentUser?.loyaltyPoints ?? 0) >= 50;
  const discount =
    useLoyalty && canRedeemPoints ? Math.min(50, Math.round(subtotal * 0.25)) : 0;
  const grandTotal = Math.max(0, subtotal + taxAmount + deliveryFee - discount);

  const visibleOrders = currentUser
    ? orders.filter(
        (o) =>
          o.userId === currentUser.uid ||
          o.customerPhone === currentUser.phone ||
          o.customerName === currentUser.displayName
      )
    : orders;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = await placeOrder({
      customerName,
      customerPhone,
      deliveryAddress,
      orderType,
      tableNumber,
      paymentMethod,
      useLoyaltyDiscount: useLoyalty,
      notes,
    });
    if (id) {
      setLastPlacedId(id);
      setNotes('');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Online Food Ordering Checkout */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8">
            <h1 className="font-display text-2xl font-bold text-espresso-900">
              Online Food Checkout
            </h1>
            <p className="mt-1 text-xs text-espresso-700">
              Order fresh from LAJIJ BAKKERY for Dumraon home delivery, express counter takeaway, or dine-in table service.
            </p>

            {lastPlacedId && (
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-bold">Order #{lastPlacedId} received by our kitchen!</p>
                  <p className="mt-0.5">
                    Payment status is marked Pending until collected on delivery or at the Dumraon counter.
                  </p>
                </div>
              </div>
            )}

            {cart.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-cream-300 bg-cream-50 p-8 text-center">
                <ShoppingBag className="mx-auto h-10 w-10 text-saffron-600" />
                <h3 className="mt-3 font-display text-lg font-bold text-espresso-900">
                  No items in your basket yet
                </h3>
                <p className="mt-1 text-xs text-espresso-700">
                  Browse our artisanal bakery, tandoor, biryani, and chai menu to place an order.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="mt-4 rounded-xl bg-saffron-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-saffron-600"
                >
                  Explore Menu
                </button>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="mt-6 space-y-5">
                {/* Order Mode Tabs */}
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase text-espresso-700">
                    Fulfillment Type
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'Delivery', icon: <MapPin className="h-4 w-4" /> },
                        { id: 'Takeaway', icon: <Store className="h-4 w-4" /> },
                        { id: 'Dine-In QR', icon: <Utensils className="h-4 w-4" /> },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setOrderType(opt.id)}
                        className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-xs font-bold transition ${
                          orderType === opt.id
                            ? 'border-espresso-900 bg-espresso-900 text-cream-50'
                            : 'border-cream-300 bg-cream-50 text-espresso-800 hover:bg-cream-100'
                        }`}
                      >
                        {opt.icon}
                        {opt.id}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98350 XXXXX"
                      className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                {orderType === 'Delivery' && (
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                      Delivery Address (Dumraon) *
                    </label>
                    <input
                      type="text"
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                )}

                {orderType === 'Dine-In QR' && (
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                      Table Number
                    </label>
                    <select
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                    >
                      {['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'Booth-A'].map((t) => (
                        <option key={t} value={t}>
                          Table {t}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                  >
                    <option value="Cash on Delivery / Pay at Counter">
                      Cash on Delivery / Pay at Counter
                    </option>
                    <option value="Card / UPI at Counter">Card / UPI at Counter</option>
                  </select>
                  <p className="mt-1.5 flex items-center gap-1 text-[11px] text-espresso-700/75">
                    <AlertCircle className="h-3.5 w-3.5 text-saffron-600" />
                    Online payment gateway is disabled until Razorpay/UPI API credentials are added in Admin Settings.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                    Cooking Instructions
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Less spicy, eggless cake message..."
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                  />
                </div>

                {canRedeemPoints && (
                  <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-saffron-300 bg-saffron-400/10 px-4 py-3">
                    <span className="flex items-center gap-2 text-xs font-bold text-espresso-900">
                      <Sparkles className="h-4 w-4 text-saffron-600" />
                      Redeem 50 loyalty points (Up to ₹50 off)
                    </span>
                    <input
                      type="checkbox"
                      checked={useLoyalty}
                      onChange={(e) => setUseLoyalty(e.target.checked)}
                      className="h-4 w-4 accent-saffron-600"
                    />
                  </label>
                )}

                {/* Bill Summary */}
                <div className="space-y-1.5 rounded-2xl bg-cream-100 p-4 text-sm">
                  {cart.map((c) => (
                    <div key={c.item.id} className="flex justify-between text-xs text-espresso-800">
                      <span>
                        {c.quantity}× {c.item.name}
                      </span>
                      <span className="font-mono font-semibold">
                        {formatInr(c.item.price * c.quantity)}
                      </span>
                    </div>
                  ))}
                  <div className="my-2 border-t border-cream-300" />
                  <div className="flex justify-between text-xs text-espresso-700">
                    <span>Subtotal</span>
                    <span className="font-mono">{formatInr(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-espresso-700">
                    <span>GST ({profile.taxRatePercent}%)</span>
                    <span className="font-mono">{formatInr(taxAmount)}</span>
                  </div>
                  {orderType === 'Delivery' && (
                    <div className="flex justify-between text-xs text-espresso-700">
                      <span>Dumraon Delivery Fee</span>
                      <span className="font-mono">{formatInr(deliveryFee)}</span>
                    </div>
                  )}
                  {discount > 0 && (
                    <div className="flex justify-between text-xs font-bold text-emerald-700">
                      <span>Loyalty Discount</span>
                      <span className="font-mono">-{formatInr(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-cream-300 pt-2 text-base font-bold text-espresso-900">
                    <span>Total Payable</span>
                    <span className="font-mono text-saffron-600">{formatInr(grandTotal)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-saffron-500 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-saffron-600"
                >
                  Confirm &amp; Place Order ({formatInr(grandTotal)})
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right: Loyalty & Order History */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-3xl bg-espresso-900 p-6 text-cream-50 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-saffron-500/20 text-saffron-400">
                  <Award className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-saffron-400">
                    {currentUser ? `${currentUser.loyaltyTier} Rewards` : 'Guest Ordering'}
                  </p>
                  <h2 className="font-display text-xl font-bold text-white">
                    {currentUser ? `${currentUser.loyaltyPoints} Points Available` : 'Sign In for Loyalty Points'}
                  </h2>
                </div>
              </div>
              {!currentUser && (
                <button
                  type="button"
                  onClick={() => onNavigate('auth')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-saffron-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-saffron-600"
                >
                  <Smartphone className="h-3.5 w-3.5" /> Phone OTP Sign In
                </button>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-espresso-900">
                <Receipt className="h-5 w-5 text-saffron-600" />
                Order History
              </h2>
              <span className="text-xs font-semibold text-espresso-700">
                {visibleOrders.length} orders
              </span>
            </div>

            <div className="mt-4 space-y-3.5">
              {visibleOrders.length === 0 ? (
                <p className="py-8 text-center text-sm text-espresso-700">
                  No orders placed yet.
                </p>
              ) : (
                visibleOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-cream-200 bg-cream-50/70 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-espresso-900">
                          {order.invoiceNumber}
                        </span>
                        <span className="text-xs text-espresso-700">
                          {order.orderType}
                          {order.tableNumber ? ` · ${order.tableNumber}` : ''}
                        </span>
                        {order.isDemoData && <DemoBadge label="Demo" />}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <StatusBadge status={order.status} />
                        <StatusBadge status={order.paymentStatus} />
                      </div>
                    </div>

                    <p className="mt-2 text-xs font-medium text-espresso-800">{order.itemsSummary}</p>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-cream-200 pt-2.5 text-xs">
                      <div>
                        <span className="font-mono text-sm font-bold text-saffron-600">
                          {formatInr(order.totalAmount)}
                        </span>
                        {order.assignedWaiterName && (
                          <span className="ml-2 text-espresso-700">
                            · Waiter: {order.assignedWaiterName}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => reorderPastOrder(order)}
                          className="inline-flex items-center gap-1 rounded-lg border border-cream-300 bg-white px-2.5 py-1 font-bold text-espresso-900 hover:bg-cream-100"
                        >
                          <RefreshCw className="h-3 w-3" /> Reorder
                        </button>
                        {order.status === 'Placed' && (
                          <button
                            type="button"
                            onClick={() => cancelMyOrder(order.id)}
                            className="rounded-lg bg-rose-100 px-2.5 py-1 font-bold text-rose-800 hover:bg-rose-200"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
