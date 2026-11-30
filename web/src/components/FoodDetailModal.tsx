import React, { useState } from 'react';
import { Clock, Flame, Minus, Plus, ShoppingBag, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MenuItem } from '../types';
import { DemoBadge, DishArtwork, formatInr, VegBadge } from './BrandAssets';

interface FoodDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

export const FoodDetailModal: React.FC<FoodDetailModalProps> = ({ item, onClose }) => {
  const { addToCart, profile } = useApp();
  const [qty, setQty] = useState(1);

  if (!item) return null;

  const gstEstimate = Math.round(item.price * qty * (profile.taxRatePercent / 100));

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-espresso-950/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dish-modal-title"
        className="animate-scale-in relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-cream-200 bg-cream-50 shadow-2xl"
      >
        <div className="relative">
          <DishArtwork item={item} className="h-60 w-full sm:h-64" />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-espresso-950/75 text-white backdrop-blur-sm transition hover:bg-saffron-500"
            aria-label="Close food details"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute bottom-3 left-4 flex flex-wrap items-center gap-2">
            {item.popular && (
              <span className="inline-flex items-center gap-1 rounded-full bg-saffron-500 px-3 py-1 text-[11px] font-bold text-white shadow">
                <Sparkles className="h-3 w-3" /> Guest Favourite
              </span>
            )}
            {item.isDemoData && <DemoBadge label="Sample Demo Dish" />}
          </div>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-saffron-600">
                {item.category}
              </p>
              <h2
                id="dish-modal-title"
                className="mt-0.5 font-display text-2xl font-bold text-espresso-900"
              >
                {item.name}
              </h2>
              <p className="text-sm font-semibold text-espresso-700">{item.hindiName}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <VegBadge veg={item.veg} />
              <span className="font-mono text-2xl font-bold text-saffron-600">
                {formatInr(item.price)}
              </span>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-espresso-800">{item.description}</p>

          <div className="mt-4 grid grid-cols-3 gap-2.5 rounded-2xl border border-cream-200 bg-white p-3.5 text-center text-xs">
            <div>
              <p className="text-[10px] font-bold uppercase text-espresso-700/70">Portion</p>
              <p className="mt-0.5 font-bold text-espresso-900">{item.portionSize}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase text-espresso-700/70">Prep Time</p>
              <p className="mt-0.5 flex items-center justify-center gap-1 font-bold text-espresso-900">
                <Clock className="h-3.5 w-3.5 text-saffron-600" /> {item.prepTimeMinutes} min
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase text-espresso-700/70">Profile</p>
              <p className="mt-0.5 flex items-center justify-center gap-1 font-bold text-espresso-900">
                <Flame className="h-3.5 w-3.5 text-saffron-600" /> {item.spiceLevel}
              </p>
            </div>
          </div>

          {item.ingredients.length > 0 && (
            <div className="mt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-espresso-700">
                Key Ingredients
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {item.ingredients.map((ing) => (
                  <span
                    key={ing}
                    className="rounded-full border border-cream-300 bg-white px-2.5 py-1 text-xs font-medium text-espresso-800"
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </div>
          )}

          {item.allergens.length > 0 && (
            <p className="mt-3 text-xs text-espresso-700/80">
              <strong>Allergens:</strong> {item.allergens.join(', ')}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-cream-200 pt-4">
            <div className="flex items-center gap-2 rounded-xl border border-cream-300 bg-white px-2 py-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="rounded-lg p-1.5 text-espresso-900 hover:bg-cream-100"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[24px] text-center font-mono text-sm font-bold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                className="rounded-lg p-1.5 text-espresso-900 hover:bg-cream-100"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!item.available}
              onClick={() => {
                addToCart(item, qty);
                onClose();
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-saffron-500 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-saffron-600 disabled:bg-cream-300"
            >
              <ShoppingBag className="h-4 w-4" />
              {item.available
                ? `Add ${qty} to Cart · ${formatInr(item.price * qty)} (+${formatInr(gstEstimate)} GST)`
                : 'Currently Sold Out'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
