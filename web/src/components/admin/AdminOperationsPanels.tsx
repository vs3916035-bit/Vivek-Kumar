import React, { useState } from 'react';
import { BarChart3, CalendarCheck, Lock, Printer, Receipt, Utensils } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BillingRecord, OrderStatus, PaymentStatus, ReservationStatus } from '../../types';
import { formatInr, StatusBadge } from '../BrandAssets';

export const AdminOverviewBillingPanel: React.FC = () => {
  const { orders, billingRecords, reservations, menu, profile, updateOrderAdmin } = useApp();
  const [printBill, setPrintBill] = useState<BillingRecord | null>(null);

  const nonCancelled = orders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue = nonCancelled.reduce((s, o) => s + o.totalAmount, 0);
  const avgOrderValue = nonCancelled.length > 0 ? Math.round(totalRevenue / nonCancelled.length) : 0;
  const paidRevenue = billingRecords
    .filter((b) => b.paymentStatus === 'Paid')
    .reduce((s, b) => s + b.totalAmount, 0);
  const pendingReceivables = Math.max(0, totalRevenue - paidRevenue);

  const channels = (['Delivery', 'Takeaway', 'Dine-In QR'] as const).map((type) => {
    const amount = nonCancelled
      .filter((o) => o.orderType === type)
      .reduce((s, o) => s + o.totalAmount, 0);
    return { type, amount };
  });
  const maxChannel = Math.max(1, ...channels.map((c) => c.amount));

  // Top dishes analytics computed from locked historical line items
  const dishCounts = new Map<string, { qty: number; revenue: number }>();
  nonCancelled.forEach((o) => {
    o.lineItems.forEach((line) => {
      const prev = dishCounts.get(line.name) ?? { qty: 0, revenue: 0 };
      dishCounts.set(line.name, {
        qty: prev.qty + line.qty,
        revenue: prev.revenue + line.priceAtOrder * line.qty,
      });
    });
  });
  const topDishes = Array.from(dishCounts.entries())
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .slice(0, 4);

  const cyclePaymentStatus = (current: PaymentStatus): PaymentStatus =>
    current === 'Pending' ? 'Paid' : current === 'Paid' ? 'Refunded' : 'Pending';

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-espresso-700/70">Gross Sales</p>
          <p className="mt-1 font-mono text-2xl font-bold text-espresso-900">
            {formatInr(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-espresso-700">{nonCancelled.length} active orders</p>
        </div>
        <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-espresso-700/70">Collected / Pending</p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-700">
            {formatInr(paidRevenue)}
          </p>
          <p className="mt-1 text-xs text-espresso-700">Pending: {formatInr(pendingReceivables)}</p>
        </div>
        <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-espresso-700/70">Avg Order Value</p>
          <p className="mt-1 font-mono text-2xl font-bold text-saffron-600">
            {formatInr(avgOrderValue)}
          </p>
          <p className="mt-1 text-xs text-espresso-700">{menu.length} menu dishes live</p>
        </div>
        <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase text-espresso-700/70">Table Bookings</p>
          <p className="mt-1 font-mono text-2xl font-bold text-espresso-900">
            {reservations.filter((r) => r.status !== 'Cancelled').length}
          </p>
          <p className="mt-1 text-xs text-espresso-700">Active reservations</p>
        </div>
      </div>

      {/* Sales Analytics */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-display text-xl font-bold text-espresso-900">
            <BarChart3 className="h-5 w-5 text-saffron-600" />
            Sales Analytics by Channel
          </h3>
          <div className="mt-4 space-y-3">
            {channels.map((ch) => (
              <div key={ch.type}>
                <div className="flex justify-between text-xs font-bold text-espresso-900">
                  <span>{ch.type}</span>
                  <span className="font-mono">{formatInr(ch.amount)}</span>
                </div>
                <div className="mt-1 h-3 overflow-hidden rounded-full bg-cream-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-saffron-500 to-espresso-900"
                    style={{ width: `${Math.round((ch.amount / maxChannel) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
          <h3 className="font-display text-xl font-bold text-espresso-900">
            Top Performing Dishes
          </h3>
          <div className="mt-4 space-y-2.5">
            {topDishes.length === 0 ? (
              <p className="text-xs text-espresso-700">No sales recorded yet.</p>
            ) : (
              topDishes.map(([dishName, stat]) => (
                <div
                  key={dishName}
                  className="flex items-center justify-between rounded-xl border border-cream-200 bg-cream-50 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-espresso-900">{dishName}</p>
                    <p className="text-espresso-700">{stat.qty} units sold</p>
                  </div>
                  <span className="font-mono text-sm font-bold text-saffron-600">
                    {formatInr(stat.revenue)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Immutable Historical Billing & Payment Records */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-display text-xl font-bold text-espresso-900">
              <Receipt className="h-5 w-5 text-saffron-600" />
              Immutable Billing &amp; Payment Records
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-espresso-700">
              <Lock className="h-3.5 w-3.5 text-emerald-700" />
              Historical item prices &amp; GST rates are permanently locked at order time regardless of future menu edits.
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-cream-200 uppercase text-espresso-700/80">
              <tr>
                <th className="py-2.5 pr-3">Invoice</th>
                <th className="py-2.5 pr-3">Customer</th>
                <th className="py-2.5 pr-3">Method</th>
                <th className="py-2.5 pr-3">Locked Total</th>
                <th className="py-2.5 pr-3">Payment</th>
                <th className="py-2.5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {billingRecords.map((bill) => {
                const parentOrder = orders.find((o) => o.id === bill.orderId);
                return (
                  <tr key={bill.id}>
                    <td className="py-3 pr-3 font-mono font-bold text-espresso-900">
                      {bill.invoiceNumber}
                    </td>
                    <td className="py-3 pr-3 font-semibold text-espresso-900">
                      {bill.customerName}
                    </td>
                    <td className="py-3 pr-3 text-espresso-700">{bill.paymentMethod}</td>
                    <td className="py-3 pr-3 font-mono font-bold text-espresso-900">
                      {formatInr(bill.totalAmount)}
                    </td>
                    <td className="py-3 pr-3">
                      <button
                        type="button"
                        onClick={() =>
                          parentOrder &&
                          updateOrderAdmin(
                            parentOrder.id,
                            parentOrder.status,
                            cyclePaymentStatus(bill.paymentStatus),
                            parentOrder.assignedWaiterName
                          )
                        }
                        title="Click to cycle Pending / Paid / Refunded"
                      >
                        <StatusBadge status={bill.paymentStatus} />
                      </button>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setPrintBill(bill)}
                        className="inline-flex items-center gap-1 rounded-lg border border-cream-300 px-2.5 py-1 font-bold text-espresso-900 hover:bg-cream-100"
                      >
                        <Printer className="h-3.5 w-3.5" /> Receipt
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Printable Tax Invoice Preview */}
        {printBill && (
          <div className="mt-6 rounded-2xl border-2 border-espresso-900 bg-cream-50 p-6">
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-display text-lg font-bold text-espresso-900">
                  {profile.name} ({profile.hindiName})
                </h4>
                <p className="text-xs text-espresso-700">{profile.address}</p>
                <p className="font-mono text-xs text-espresso-700">GSTIN: {profile.gstNumber}</p>
              </div>
              <div className="no-print flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-lg bg-espresso-900 px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Printer className="h-3.5 w-3.5" /> Print Invoice
                </button>
                <button
                  type="button"
                  onClick={() => setPrintBill(null)}
                  className="rounded-lg border border-cream-300 bg-white px-3 py-1.5 text-xs font-bold"
                >
                  Close
                </button>
              </div>
            </div>
            <div className="my-3 border-t border-dashed border-espresso-700/40" />
            <div className="flex justify-between text-xs font-semibold">
              <span>Invoice: {printBill.invoiceNumber}</span>
              <span>
                Customer: {printBill.customerName} ({printBill.customerPhone})
              </span>
            </div>
            <div className="mt-3 space-y-1 text-xs">
              {printBill.lineItems.map((l) => (
                <div key={l.itemId} className="flex justify-between">
                  <span>
                    {l.qty}× {l.name} (@ {formatInr(l.priceAtOrder)})
                  </span>
                  <span className="font-mono">{formatInr(l.priceAtOrder * l.qty)}</span>
                </div>
              ))}
            </div>
            <div className="my-3 border-t border-dashed border-espresso-700/40" />
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono">{formatInr(printBill.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST ({printBill.taxRateAtOrder}%)</span>
                <span className="font-mono">{formatInr(printBill.taxAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span className="font-mono">{formatInr(printBill.deliveryFee)}</span>
              </div>
              {printBill.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="font-mono">-{formatInr(printBill.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-espresso-900">
                <span>Grand Total ({printBill.paymentStatus})</span>
                <span className="font-mono">{formatInr(printBill.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const AdminOrdersTablesPanel: React.FC = () => {
  const { orders, reservations, staff, updateOrderAdmin, updateReservationAdmin } = useApp();
  const waiters = staff.filter((s) => s.role === 'Waiter' && s.active);

  const orderStatuses: OrderStatus[] = [
    'Placed',
    'Preparing',
    'Ready',
    'Out for Delivery',
    'Completed',
    'Cancelled',
  ];
  const resStatuses: ReservationStatus[] = [
    'Requested',
    'Confirmed',
    'Seated',
    'Completed',
    'Cancelled',
  ];

  return (
    <div className="space-y-6">
      {/* Live Orders Queue */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
        <h3 className="flex items-center gap-2 font-display text-xl font-bold text-espresso-900">
          <Utensils className="h-5 w-5 text-saffron-600" />
          Order Queue &amp; Waiter Assignment ({orders.length})
        </h3>

        <div className="mt-4 space-y-3">
          {orders.map((ord) => (
            <div key={ord.id} className="rounded-2xl border border-cream-200 bg-cream-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-sm font-bold text-espresso-900">
                    {ord.invoiceNumber}
                  </span>
                  <span className="ml-2 text-xs font-bold text-saffron-600">
                    {ord.customerName} · {ord.customerPhone}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={ord.status} />
                  <StatusBadge status={ord.paymentStatus} />
                </div>
              </div>
              <p className="mt-1.5 text-xs text-espresso-800">{ord.itemsSummary}</p>
              <p className="mt-1 text-xs text-espresso-700/80">
                {ord.orderType} · {ord.deliveryAddress} ·{' '}
                <strong className="font-mono text-espresso-900">
                  {formatInr(ord.totalAmount)}
                </strong>
              </p>

              <div className="mt-3 grid gap-2.5 border-t border-cream-200 pt-3 sm:grid-cols-3">
                <select
                  value={ord.status}
                  onChange={(e) =>
                    updateOrderAdmin(
                      ord.id,
                      e.target.value as OrderStatus,
                      ord.paymentStatus,
                      ord.assignedWaiterName
                    )
                  }
                  className="rounded-xl border border-cream-300 bg-white px-3 py-1.5 text-xs font-semibold"
                >
                  {orderStatuses.map((st) => (
                    <option key={st} value={st}>
                      Status: {st}
                    </option>
                  ))}
                </select>

                <select
                  value={ord.paymentStatus}
                  onChange={(e) =>
                    updateOrderAdmin(
                      ord.id,
                      ord.status,
                      e.target.value as PaymentStatus,
                      ord.assignedWaiterName
                    )
                  }
                  className="rounded-xl border border-cream-300 bg-white px-3 py-1.5 text-xs font-semibold"
                >
                  {(['Pending', 'Paid', 'Refunded'] as const).map((ps) => (
                    <option key={ps} value={ps}>
                      Payment: {ps}
                    </option>
                  ))}
                </select>

                <select
                  value={ord.assignedWaiterName}
                  onChange={(e) =>
                    updateOrderAdmin(ord.id, ord.status, ord.paymentStatus, e.target.value)
                  }
                  className="rounded-xl border border-cream-300 bg-white px-3 py-1.5 text-xs font-semibold"
                >
                  <option value="">Assign Waiter (Optional)</option>
                  {waiters.map((w) => (
                    <option key={w.id} value={w.name}>
                      Waiter: {w.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Table Bookings Desk */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
        <h3 className="flex items-center gap-2 font-display text-xl font-bold text-espresso-900">
          <CalendarCheck className="h-5 w-5 text-saffron-600" />
          Table Booking Management ({reservations.length})
        </h3>
        <div className="mt-4 space-y-3">
          {reservations.map((res) => (
            <div
              key={res.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-cream-200 bg-cream-50 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-saffron-600">#{res.id}</span>
                  <span className="font-bold text-espresso-900">
                    {res.guestName} ({res.guestCount} guests)
                  </span>
                  <StatusBadge status={res.status} />
                </div>
                <p className="mt-1 text-xs text-espresso-700">
                  {res.reservationDate} · {res.timeSlot} · {res.seatingPreference} ·{' '}
                  {res.guestPhone}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={res.tableAssigned}
                  onChange={(e) => updateReservationAdmin(res.id, res.status, e.target.value)}
                  className="rounded-xl border border-cream-300 bg-white px-3 py-1.5 text-xs font-semibold"
                >
                  <option value="">Assign Table</option>
                  {['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'Booth-A', 'Lounge-1'].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <select
                  value={res.status}
                  onChange={(e) =>
                    updateReservationAdmin(
                      res.id,
                      e.target.value as ReservationStatus,
                      res.tableAssigned
                    )
                  }
                  className="rounded-xl border border-cream-300 bg-white px-3 py-1.5 text-xs font-semibold"
                >
                  {resStatuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
