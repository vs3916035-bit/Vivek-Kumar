import React, { useMemo, useState } from 'react';
import { Clock, Info, Leaf, Minus, Plus, Search, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MENU_CATEGORIES } from '../data/seedData';
import { MenuItem } from '../types';
import { DemoBadge, DishArtwork, formatInr, VegBadge } from '../components/BrandAssets';
import { FoodDetailModal } from '../components/FoodDetailModal';

interface MenuPageProps {
  onOpenCart: () => void;
}

export const MenuPage: React.FC<MenuPageProps> = ({ onOpenCart }) => {
  const { menu, cart, addToCart, decrementCart, profile } = useApp();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc'>('popular');
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);

  const hasDemoItems = menu.some((m) => m.isDemoData);

  const filteredItems = useMemo(() => {
    const matched = menu.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (vegOnly && !item.veg) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.hindiName.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...matched].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...matched].sort((a, b) => b.price - a.price);
    }
    return [...matched].sort((a, b) => Number(b.popular) - Number(a.popular));
  }, [menu, selectedCategory, vegOnly, search, sortBy]);

  const getQty = (id: string) => cart.find((c) => c.item.id === id)?.quantity ?? 0;
  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);
  const cartTotal = cart.reduce((s, c) => s + c.item.price * c.quantity, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-cream-200 pb-6 md:flex-row md:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-saffron-600">
              {profile.activeMenuVersion}
            </span>
            {hasDemoItems && <DemoBadge label="Sample Demo Menu" />}
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold text-espresso-900 sm:text-4xl">
            Our Fresh Bakery &amp; Kitchen Menu
          </h1>
          <p className="mt-1 text-sm text-espresso-700">
            Click any dish for full ingredients, portion size &amp; allergen details. Prices exclude{' '}
            {profile.taxRatePercent}% GST.
          </p>
        </div>

        {/* Search, Sort & Veg filter */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-700/60" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search croissants, biryani, chai..."
              className="w-full rounded-xl border border-cream-300 bg-white py-2.5 pl-10 pr-4 text-sm text-espresso-900 focus:border-saffron-500 focus:outline-none sm:w-64"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'popular' | 'price-asc' | 'price-desc')
            }
            aria-label="Sort menu items"
            className="rounded-xl border border-cream-300 bg-white px-3 py-2.5 text-xs font-bold text-espresso-900 focus:border-saffron-500 focus:outline-none"
          >
            <option value="popular">Sort: Recommended</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
          <button
            type="button"
            onClick={() => setVegOnly((v) => !v)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
              vegOnly
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-cream-300 bg-white text-espresso-900 hover:border-emerald-500'
            }`}
          >
            <Leaf className="h-4 w-4" />
            Pure Veg Only
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {['All', ...MENU_CATEGORIES].map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-espresso-900 text-cream-50 shadow-sm'
                  : 'border border-cream-300 bg-white text-espresso-800 hover:bg-cream-100'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Menu Grid */}
      {filteredItems.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-cream-200 bg-white p-12 text-center">
          <h3 className="font-display text-xl font-bold text-espresso-900">No matching dishes</h3>
          <p className="mt-1 text-sm text-espresso-700">
            Try clearing your search keyword or switching off Pure Veg filter.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const qty = getQty(item.id);
            return (
              <article
                key={item.id}
                onClick={() => setSelectedDish(item)}
                className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  item.available ? 'border-cream-200' : 'border-rose-200 opacity-75'
                }`}
              >
                <div className="relative">
                  <DishArtwork item={item} className="h-48 w-full" />
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    {item.popular && (
                      <span className="rounded-full bg-saffron-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow">
                        Bestseller
                      </span>
                    )}
                  </div>
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-espresso-950/75 px-2.5 py-1 text-[10px] font-bold text-cream-50 backdrop-blur-sm">
                    <Info className="h-3 w-3 text-saffron-400" /> Details
                  </span>
                  {!item.available && (
                    <span className="absolute inset-0 flex items-center justify-center bg-espresso-950/60 text-sm font-bold uppercase tracking-widest text-white">
                      Sold Out Today
                    </span>
                  )}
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
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-espresso-700/85">
                      {item.description}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-espresso-700">
                      <span className="rounded-md bg-cream-100 px-2 py-0.5">{item.portionSize}</span>
                      <span className="rounded-md bg-cream-100 px-2 py-0.5">{item.spiceLevel}</span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-cream-100 px-2 py-0.5">
                        <Clock className="h-3 w-3" /> {item.prepTimeMinutes}m
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-cream-100 pt-3">
                    <span className="font-mono text-xl font-bold text-espresso-900">
                      {formatInr(item.price)}
                    </span>

                    {qty > 0 ? (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-2 rounded-xl bg-espresso-900 px-2 py-1 text-cream-50"
                      >
                        <button
                          type="button"
                          onClick={() => decrementCart(item.id)}
                          className="rounded-lg p-1 hover:bg-espresso-700"
                          aria-label={`Remove one ${item.name}`}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="min-w-[20px] text-center font-mono text-sm font-bold">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="rounded-lg p-1 hover:bg-espresso-700"
                          aria-label={`Add one more ${item.name}`}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!item.available}
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(item);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-saffron-500 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-saffron-600 disabled:cursor-not-allowed disabled:bg-cream-300"
                      >
                        <Plus className="h-4 w-4" />
                        Add
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Floating Cart Bar */}
      {cartCount > 0 && (
        <div className="fixed bottom-4 left-1/2 z-30 w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
          <button
            type="button"
            onClick={onOpenCart}
            className="flex w-full items-center justify-between rounded-2xl bg-espresso-900 px-5 py-3.5 text-cream-50 shadow-2xl ring-2 ring-saffron-500/50 transition hover:bg-espresso-800"
          >
            <div className="flex items-center gap-3">
              <ShoppingBag className="h-5 w-5 text-saffron-400" />
              <div className="text-left">
                <p className="text-xs font-bold text-saffron-400">{cartCount} items in basket</p>
                <p className="font-mono text-sm font-bold">{formatInr(cartTotal)} + taxes</p>
              </div>
            </div>
            <span className="rounded-xl bg-saffron-500 px-3.5 py-1.5 text-xs font-bold text-white">
              View Cart
            </span>
          </button>
        </div>
      )}

      <FoodDetailModal item={selectedDish} onClose={() => setSelectedDish(null)} />
    </div>
  );
};
