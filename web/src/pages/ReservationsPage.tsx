import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Sparkles, Users, Utensils } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TableReservation } from '../types';
import { StatusBadge } from '../components/BrandAssets';

export const ReservationsPage: React.FC = () => {
  const { currentUser, reservations, profile, createReservation, cancelReservation } = useApp();

  const today = new Date().toISOString().split('T')[0];
  const [guestName, setGuestName] = useState(currentUser?.displayName ?? '');
  const [guestPhone, setGuestPhone] = useState(currentUser?.phone ?? '');
  const [guestCount, setGuestCount] = useState(4);
  const [reservationDate, setReservationDate] = useState(today);
  const [timeSlot, setTimeSlot] = useState('7:30 PM');
  const [seatingPreference, setSeatingPreference] =
    useState<TableReservation['seatingPreference']>('Indoor Dining');
  const [specialRequest, setSpecialRequest] = useState('');

  useEffect(() => {
    if (currentUser) {
      setGuestName((prev) => prev || currentUser.displayName);
      setGuestPhone((prev) => prev || currentUser.phone);
    }
  }, [currentUser]);

  const timeSlots = ['12:30 PM', '1:30 PM', '5:30 PM', '7:00 PM', '7:30 PM', '8:30 PM', '9:30 PM'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestPhone.trim()) return;
    await createReservation({
      guestName,
      guestPhone,
      guestCount,
      reservationDate,
      timeSlot,
      seatingPreference,
      specialRequest,
    });
    setSpecialRequest('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Booking Form */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron-400/15 px-3 py-1 text-xs font-bold text-saffron-700">
              <Sparkles className="h-3.5 w-3.5" /> {profile.name} Dining Room
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-espresso-900">
              Reserve Your Table
            </h1>
            <p className="mt-1 text-sm text-espresso-700">
              Book indoor dining, our bakery lounge, or a family booth at SH 79, Dumraon.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                    Guest Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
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
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+91 98350 XXXXX"
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase text-espresso-700">
                    <Calendar className="h-3.5 w-3.5" /> Date
                  </label>
                  <input
                    type="date"
                    min={today}
                    value={reservationDate}
                    onChange={(e) => setReservationDate(e.target.value)}
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase text-espresso-700">
                    <Users className="h-3.5 w-3.5" /> Party Size
                  </label>
                  <select
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase text-espresso-700">
                  <Clock className="h-3.5 w-3.5" /> Select Time Slot
                </label>
                <div className="flex flex-wrap gap-2">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeSlot(slot)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        timeSlot === slot
                          ? 'border-espresso-900 bg-espresso-900 text-cream-50'
                          : 'border-cream-300 bg-cream-50 text-espresso-800 hover:bg-cream-100'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase text-espresso-700">
                  <Utensils className="h-3.5 w-3.5" /> Seating Zone
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Indoor Dining', 'Bakery Lounge', 'Family Booth'] as const).map((zone) => (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => setSeatingPreference(zone)}
                      className={`rounded-xl border px-2 py-2.5 text-xs font-bold transition ${
                        seatingPreference === zone
                          ? 'border-saffron-500 bg-saffron-500 text-white'
                          : 'border-cream-300 bg-cream-50 text-espresso-800'
                      }`}
                    >
                      {zone}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                  Special Occasion or Request
                </label>
                <input
                  type="text"
                  value={specialRequest}
                  onChange={(e) => setSpecialRequest(e.target.value)}
                  placeholder="Birthday cake surprise, high chair, quiet corner..."
                  className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-saffron-500 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-saffron-600"
              >
                Request Table Reservation
              </button>
            </form>
          </div>
        </div>

        {/* Reservation List */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-display text-2xl font-bold text-espresso-900">
              Table Bookings Tracker
            </h2>
            <p className="mt-1 text-xs text-espresso-700">
              Track confirmation and assigned table numbers from our host desk.
            </p>

            <div className="mt-6 space-y-3.5">
              {reservations.length === 0 ? (
                <p className="py-10 text-center text-sm text-espresso-700">
                  No table reservations yet.
                </p>
              ) : (
                reservations.map((res) => (
                  <div
                    key={res.id}
                    className="rounded-2xl border border-cream-200 bg-cream-50 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-saffron-600">
                          #{res.id}
                        </span>
                        <h3 className="font-display text-lg font-bold text-espresso-900">
                          {res.guestName} · {res.guestCount} Guests
                        </h3>
                      </div>
                      <StatusBadge status={res.status} />
                    </div>
                    <p className="mt-1 text-xs font-semibold text-espresso-800">
                      {res.reservationDate} at {res.timeSlot} · {res.seatingPreference}
                    </p>
                    {res.tableAssigned && (
                      <p className="mt-1 text-xs font-bold text-emerald-700">
                        Assigned Table: {res.tableAssigned}
                      </p>
                    )}
                    {res.specialRequest && (
                      <p className="mt-1 text-xs italic text-espresso-700/80">
                        “{res.specialRequest}”
                      </p>
                    )}
                    {(res.status === 'Requested' || res.status === 'Confirmed') && (
                      <div className="mt-3 flex justify-end border-t border-cream-200 pt-2">
                        <button
                          type="button"
                          onClick={() => cancelReservation(res.id)}
                          className="rounded-lg bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800 hover:bg-rose-200"
                        >
                          Cancel Booking
                        </button>
                      </div>
                    )}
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
