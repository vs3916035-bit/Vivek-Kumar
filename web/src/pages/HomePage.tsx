import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CalendarClock,
  ChefHat,
  Flame,
  Info,
  MapPin,
  Plus,
  Send,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MenuItem, PageRoute } from '../types';
import { DemoBadge, DishArtwork, formatInr, VegBadge } from '../components/BrandAssets';
import { DumraonMapSection } from '../components/DumraonMapSection';
import { FoodDetailModal } from '../components/FoodDetailModal';

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { profile, menu, addToCart, submitContactMessage, currentUser } = useApp();

  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [senderName, setSenderName] = useState(currentUser?.displayName ?? '');
  const [senderEmail, setSenderEmail] = useState(currentUser?.email ?? '');
  const [senderPhone, setSenderPhone] = useState(currentUser?.phone ?? '');
  const [subject, setSubject] = useState('Catering / Custom Cake Inquiry');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const featuredItems = menu.filter((m) => m.popular && m.available).slice(0, 6);
  const hasDemoItems = menu.some((m) => m.isDemoData);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !message.trim()) return;
    await submitContactMessage({
      senderName,
      senderEmail,
      senderPhone,
      subject,
      message,
    });
    setMessage('');
    setSent(true);
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-espresso-900 text-cream-50">
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 20%, #FF8C42 0%, transparent 44%), radial-gradient(circle at 85% 75%, #C44F08 0%, transparent 45%)',
          }}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:px-8">
          <div className="animate-fade-up lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-saffron-400/40 bg-saffron-500/15 px-3.5 py-1.5 text-xs font-bold tracking-wide text-saffron-400">
                <Sparkles className="h-3.5 w-3.5" />
                DUMRAON&apos;S ARTISANAL BAKERY &amp; MODERN INDIAN KITCHEN
              </div>
              {hasDemoItems && <DemoBadge label="Demo Catalog Active" />}
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              {profile.name}
              <span className="mt-1 block text-2xl font-semibold text-saffron-400 sm:text-3xl">
                {profile.hindiName}
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-cream-200 sm:text-lg">
              {profile.tagline}. Hand-laminated saffron croissants baked every dawn, smoky clay-oven
              tandoor platters, slow-cooked handi dum biryani, and authentic Bihari hospitality on{' '}
              <span className="font-semibold text-white">SH 79, Dumraon</span>.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="inline-flex items-center gap-2 rounded-full bg-saffron-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-saffron-600"
              >
                <UtensilsCrossed className="h-4 w-4" />
                Explore Food Menu
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('reservations')}
                className="inline-flex items-center gap-2 rounded-full border border-cream-200/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-cream-50 backdrop-blur-sm transition hover:bg-white/20"
              >
                <CalendarClock className="h-4 w-4 text-saffron-400" />
                Book a Table
              </button>
            </div>

            <div className="mt-8 flex flex-wrap gap-6 border-t border-espresso-800 pt-6 text-xs text-cream-200/85">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-saffron-400" />
                <span>{profile.plusCode}, Dumraon</span>
              </div>
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-saffron-400" />
                <span>{profile.openingHours}</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-saffron-400" />
                <span>100% Freshly Baked Daily</span>
              </div>
            </div>
          </div>

          {/* Hero Photography Collage */}
          <div className="grid grid-cols-2 gap-3.5 lg:col-span-5">
            {featuredItems.slice(0, 4).map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedDish(item)}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-espresso-700/70 bg-espresso-800/80 shadow-xl transition duration-300 hover:-translate-y-1"
              >
                <DishArtwork item={item} className="h-32 w-full" />
                <div className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-bold text-white">{item.name}</p>
                    <VegBadge veg={item.veg} />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-saffron-400">
                      {formatInr(item.price)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(item);
                      }}
                      className="rounded-lg bg-saffron-500/25 px-2.5 py-1 text-[11px] font-bold text-saffron-400 transition hover:bg-saffron-500 hover:text-white"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Signature Specialties */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-saffron-600">
                Guest Favourites
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-espresso-900">
                Signature Creations from Our Oven &amp; Tandoor
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-saffron-600 hover:text-saffron-700"
            >
              View full menu ({menu.length} items)
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredItems.map((item) => (
              <article
                key={item.id}
                onClick={() => setSelectedDish(item)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative">
                  <DishArtwork item={item} className="h-48 w-full" />
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-espresso-950/75 px-2.5 py-1 text-[10px] font-bold text-cream-50 backdrop-blur-sm">
                    <Info className="h-3 w-3 text-saffron-400" /> Details
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg font-bold text-espresso-900 group-hover:text-saffron-600 transition">
                          {item.name}
                        </h3>
                        <p className="text-xs font-semibold text-saffron-600">{item.hindiName}</p>
                      </div>
                      <VegBadge veg={item.veg} />
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-espresso-700/85">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-cream-100 pt-3">
                    <div>
                      <span className="font-mono text-lg font-bold text-espresso-900">
                        {formatInr(item.price)}
                      </span>
                      <span className="ml-2 text-xs text-espresso-700/70">
                        · {item.portionSize}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(item);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-espresso-900 px-3.5 py-2 text-xs font-bold text-cream-50 transition hover:bg-saffron-500"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* About Us Heritage Section */}
      <section id="about" className="border-y border-cream-200 bg-cream-100/70 py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="text-xs font-bold uppercase tracking-widest text-saffron-600">
              Restaurant Introduction
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-espresso-900 sm:text-4xl">
              Where Artisanal Bakery Craft Meets Royal Bhojpur Cuisine
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-espresso-700 sm:text-base">
              Located on State Highway 79 in Dumraon,{' '}
              <strong>
                {profile.name} ({profile.hindiName})
              </strong>{' '}
              unites two culinary traditions under one warm roof. Every morning begins with
              hand-laminated saffron croissants, flaky shahi khari, and eggless rasmalai cakes. From
              midday through dinner, our clay tandoor and sealed handis prepare charcoal paneer
              tikka, garlic naan, litti chokha, and saffron dum biryani.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-4">
              <div className="rounded-2xl border border-cream-200 bg-white p-4 text-center shadow-sm">
                <p className="font-display text-2xl font-bold text-saffron-600">7:30 AM</p>
                <p className="mt-1 text-xs font-semibold text-espresso-700">First Oven Batch</p>
              </div>
              <div className="rounded-2xl border border-cream-200 bg-white p-4 text-center shadow-sm">
                <p className="font-display text-2xl font-bold text-saffron-600">100%</p>
                <p className="mt-1 text-xs font-semibold text-espresso-700">Pure Ghee &amp; Butter</p>
              </div>
              <div className="rounded-2xl border border-cream-200 bg-white p-4 text-center shadow-sm">
                <p className="font-display text-2xl font-bold text-saffron-600">3 Zones</p>
                <p className="mt-1 text-xs font-semibold text-espresso-700">Dining, Lounge &amp; Booths</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
              <ChefHat className="h-8 w-8 text-saffron-600" />
              <h3 className="mt-3 font-display text-lg font-bold text-espresso-900">
                Artisanal Bakery &amp; Custom Cakes
              </h3>
              <p className="mt-2 text-sm text-espresso-700/85">
                Eggless rasmalai tres leches, cardamom tarts, custom celebration cakes, and crisp
                tea-time khari.
              </p>
            </div>
            <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
              <Flame className="h-8 w-8 text-saffron-600" />
              <h3 className="mt-3 font-display text-lg font-bold text-espresso-900">
                Live Clay Tandoor &amp; Dum Handi
              </h3>
              <p className="mt-2 text-sm text-espresso-700/85">
                Charcoal-roasted paneer tikka, garlic naan, Awadhi veg &amp; royal chicken dum
                biryani.
              </p>
            </div>
            <div className="rounded-3xl border border-cream-200 bg-espresso-900 p-6 text-cream-50 sm:col-span-2">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Host Family Dinners &amp; Celebrations
                  </h3>
                  <p className="mt-1 text-sm text-cream-200/80">
                    Reserve a cosy family booth or bakery lounge table in seconds.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('reservations')}
                  className="shrink-0 rounded-xl bg-saffron-500 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-saffron-600"
                >
                  Book a Table
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Google Maps Location Section */}
      <DumraonMapSection />

      {/* Contact Us Section */}
      <section id="contact" className="border-t border-cream-200 bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-saffron-600">
              Get In Touch
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-espresso-900">
              Contact LAJIJ BAKKERY
            </h2>
            <p className="mt-2 text-sm text-espresso-700">
              Planning a birthday cake, corporate lunch box, or family banquet in Dumraon? Send us a
              message directly.
            </p>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="mt-8 grid gap-4 rounded-3xl border border-cream-200 bg-cream-50 p-6 shadow-sm sm:grid-cols-2 sm:p-8"
          >
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-espresso-700">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="e.g. Priya Sharma"
                className="w-full rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm text-espresso-900 focus:border-saffron-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-espresso-700">
                Phone Number
              </label>
              <input
                type="tel"
                value={senderPhone}
                onChange={(e) => setSenderPhone(e.target.value)}
                placeholder="+91 98350 XXXXX"
                className="w-full rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm text-espresso-900 focus:border-saffron-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-espresso-700">
                Email Address
              </label>
              <input
                type="email"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm text-espresso-900 focus:border-saffron-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-espresso-700">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm text-espresso-900 focus:border-saffron-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-espresso-700">
                Message *
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your order, event date, or feedback..."
                className="w-full rounded-xl border border-cream-300 bg-white px-4 py-2.5 text-sm text-espresso-900 focus:border-saffron-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
              {sent ? (
                <p className="text-xs font-bold text-emerald-700">
                  Inquiry recorded! Viewable in Admin Inbox &amp; responded by our Dumraon desk.
                </p>
              ) : (
                <span className="text-xs text-espresso-700/75">
                  Direct store desk: {profile.phone}
                </span>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-saffron-500 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-saffron-600"
              >
                <Send className="h-4 w-4" />
                Send Message
              </button>
            </div>
          </form>
        </div>
      </section>

      <FoodDetailModal item={selectedDish} onClose={() => setSelectedDish(null)} />
    </div>
  );
};
