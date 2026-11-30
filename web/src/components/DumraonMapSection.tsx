import React, { useState } from 'react';
import { Clock, Copy, ExternalLink, Mail, MapPin, Navigation, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageRoute } from '../types';
import { LajijLogo } from './BrandAssets';

export const DumraonMapSection: React.FC = () => {
  const { profile, notify } = useApp();
  const [mapMode, setMapMode] = useState<'google' | 'vector'>('google');

  const mapsUrl =
    'https://www.google.com/maps/search/?api=1&query=LAJIJ+BAKKERY,+H48R%2BWM2,+SH+79,+Dumraon,+Bihar+802136,+India';
  const embedUrl =
    'https://maps.google.com/maps?q=H48R%2BWM2%2C%20SH%2079%2C%20Dumraon%2C%20Bihar%20802136%2C%20India&t=&z=15&ie=UTF8&iwloc=&output=embed';

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${profile.name}, ${profile.address}`);
      notify('Address copied to clipboard');
    } catch {
      notify(profile.address);
    }
  };

  return (
    <section id="location" className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-lg lg:grid lg:grid-cols-12">
          {/* Google Maps Embed / Dumraon Vector Map */}
          <div className="relative min-h-[340px] bg-[#EFE3D2] lg:col-span-7">
            <div className="absolute left-4 top-4 z-10 flex rounded-xl bg-espresso-950/80 p-1 text-xs font-bold text-cream-100 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setMapMode('google')}
                className={`rounded-lg px-3 py-1 transition ${
                  mapMode === 'google' ? 'bg-saffron-500 text-white' : 'hover:text-white'
                }`}
              >
                Google Maps
              </button>
              <button
                type="button"
                onClick={() => setMapMode('vector')}
                className={`rounded-lg px-3 py-1 transition ${
                  mapMode === 'vector' ? 'bg-saffron-500 text-white' : 'hover:text-white'
                }`}
              >
                SH 79 Guide
              </button>
            </div>

            {mapMode === 'google' ? (
              <iframe
                title="LAJIJ BAKKERY Dumraon Google Map"
                src={embedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-[340px] w-full border-0"
              />
            ) : (
              <svg
                viewBox="0 0 640 380"
                className="h-full w-full object-cover"
                role="img"
                aria-label="Map showing LAJIJ BAKKERY on SH 79, Dumraon, Bihar"
              >
                <rect width="640" height="380" fill="#F2E4D1" />
                <rect x="35" y="30" width="160" height="100" rx="14" fill="#E8D4BA" />
                <rect x="230" y="35" width="180" height="95" rx="14" fill="#E8D4BA" />
                <rect x="445" y="35" width="160" height="110" rx="14" fill="#E8D4BA" />
                <rect x="40" y="210" width="185" height="130" rx="14" fill="#E8D4BA" />
                <rect x="275" y="220" width="175" height="120" rx="14" fill="#E8D4BA" />
                <rect x="480" y="220" width="125" height="120" rx="14" fill="#E8D4BA" />
                <path d="M0 170 Q 260 155 640 190" stroke="#FFF9F2" strokeWidth="26" fill="none" />
                <path
                  d="M0 170 Q 260 155 640 190"
                  stroke="#E06214"
                  strokeWidth="3"
                  strokeDasharray="10 8"
                  fill="none"
                />
                <path d="M235 0 L255 380" stroke="#FFF9F2" strokeWidth="18" fill="none" />
                <text x="58" y="150" fill="#5A3828" fontSize="13" fontWeight="700">
                  SH 79 · Buxar – Dumraon Road
                </text>
                <text x="262" y="310" fill="#5A3828" fontSize="12" fontWeight="600">
                  Dumraon Station Rd
                </text>
                <g transform="translate(345, 138)">
                  <circle cx="0" cy="18" r="24" fill="#E06214" fillOpacity="0.2" />
                  <path
                    d="M0 -24 C-13 -24 -22 -14 -22 -2 C-22 14 0 32 0 32 C0 32 22 14 22 -2 C22 -14 13 -24 0 -24 Z"
                    fill="#2B1810"
                    stroke="#FFF9F2"
                    strokeWidth="3"
                  />
                  <circle cx="0" cy="-3" r="7.5" fill="#FF8C42" />
                </g>
              </svg>
            )}

            <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-espresso-900/90 px-4 py-3 text-cream-50 backdrop-blur-md">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-saffron-400">
                  Plus Code · {profile.plusCode}
                </p>
                <p className="text-sm font-bold">{profile.name} · Dumraon</p>
              </div>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-xl bg-saffron-500 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-saffron-600"
              >
                <Navigation className="h-3.5 w-3.5" />
                Open in Google Maps
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Address & Hours */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-saffron-400/15 px-3 py-1 text-xs font-bold text-saffron-700">
                <MapPin className="h-3.5 w-3.5" /> Visit Our Flagship Kitchen
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold text-espresso-900">
                Find Us in Dumraon
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-espresso-700">
                Fresh loaves leave the stone oven every morning at 7:30 AM, followed by tandoor
                platters, dum biryani, and evening kulhad chai along State Highway 79.
              </p>

              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-saffron-600" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-espresso-700/70">
                      Address
                    </p>
                    <p className="text-sm font-semibold text-espresso-900">{profile.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-saffron-600" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-espresso-700/70">
                      Hours
                    </p>
                    <p className="text-sm font-semibold text-espresso-900">{profile.openingHours}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-saffron-600" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-espresso-700/70">
                      Phone &amp; Inquiries
                    </p>
                    <p className="text-sm font-semibold text-espresso-900">
                      {profile.phone} · {profile.email}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-cream-200 pt-5">
              <button
                type="button"
                onClick={copyAddress}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-cream-50 px-4 py-2.5 text-xs font-bold text-espresso-900 transition hover:bg-cream-200"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Address
              </button>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-espresso-900 px-4 py-2.5 text-xs font-bold text-cream-50 transition hover:bg-espresso-800"
              >
                Get Directions
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const Footer: React.FC<{ onNavigate: (page: PageRoute) => void }> = ({ onNavigate }) => {
  const { profile, firebaseActive } = useApp();

  return (
    <footer className="no-print border-t border-espresso-800 bg-espresso-900 text-cream-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <LajijLogo logoDataUrl={profile.logoDataUrl} size="md" />
              <div>
                <h4 className="font-display text-xl font-bold text-white">{profile.name}</h4>
                <p className="text-xs font-semibold text-saffron-400">{profile.hindiName}</p>
              </div>
            </div>
            <p className="mt-3 max-w-md text-sm text-cream-200/80">{profile.tagline}</p>
            <p className="mt-3 text-xs text-cream-200/70">
              {profile.address} · GSTIN: <span className="font-mono">{profile.gstNumber}</span>
            </p>
          </div>

          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-saffron-400">Explore</h5>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button type="button" onClick={() => onNavigate('home')} className="hover:text-saffron-400">
                  Home &amp; About
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('menu')} className="hover:text-saffron-400">
                  Food &amp; Bakery Menu
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('reservations')}
                  className="hover:text-saffron-400"
                >
                  Table Reservations
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('checkout')}
                  className="hover:text-saffron-400"
                >
                  Orders &amp; Tracking
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-saffron-400">
              Operations &amp; Contact
            </h5>
            <ul className="mt-3 space-y-2 text-sm text-cream-200/85">
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-saffron-400" />
                {profile.phone}
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-saffron-400" />
                {profile.email}
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="rounded-lg border border-saffron-500/40 bg-saffron-500/15 px-3 py-1.5 text-xs font-semibold text-saffron-400 hover:bg-saffron-500 hover:text-white"
                >
                  Open Owner Dashboard
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-espresso-800 pt-6 text-xs text-cream-200/65 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {profile.name} ({profile.hindiName}). Tenant ID:{' '}
            <span className="font-mono">{profile.restaurantId}</span>
          </p>
          <p>
            Mode:{' '}
            <span
              className={
                firebaseActive
                  ? 'font-semibold text-emerald-400'
                  : 'font-semibold text-saffron-400'
              }
            >
              {firebaseActive
                ? 'Connected to Cloud Firestore & Firebase Auth'
                : 'Local Demo Mode (Add Firebase Web keys in .env to sync live)'}
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};
