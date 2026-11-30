import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DishArtwork, formatInr } from './BrandAssets';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ open, onClose, onCheckout }) => {
  const { cart, profile, addToCart, decrementCart, removeFromCart, clearCart } = useApp();

  if (!open) return null;

  const subtotal = cart.reduce((acc, c) => acc + c.item.price * c.quantity, 0);
  const gst = Math.round(subtotal * (profile.taxRatePercent / 100));
  const estTotal = subtotal + gst;

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-espresso-950/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-cream-50 shadow-2xl"
        aria-label="Shopping Cart"
      >
        <div className="flex items-center justify-between border-b border-cream-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-saffron-500/15 text-saffron-600">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-espresso-900">Your Order Basket</h2>
              <p className="text-xs text-espresso-700/80">
                {cart.reduce((s, c) => s + c.quantity, 0)} items selected
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-espresso-700 hover:bg-cream-100"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-cream-200/70 text-saffron-600">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="font-display text-xl font-bold text-espresso-900">Your basket is empty</h3>
              <p className="mt-1.5 max-w-xs text-sm text-espresso-700/80">
                Explore wood-fired pastries, dum biryani, tandoor platters, and kulhad chai from LAJIJ BAKKERY.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map(({ item, quantity }) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-2xl border border-cream-200 bg-white p-3 shadow-sm"
                >
                  <DishArtwork item={item} className="h-16 w-16 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-sm font-bold text-espresso-900">{item.name}</h4>
                    <p className="text-xs text-espresso-700/75">{item.hindiName}</p>
                    <p className="mt-1 font-mono text-sm font-bold text-saffron-600">
                      {formatInr(item.price * quantity)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="text-espresso-700/50 hover:text-rose-600"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <div className="flex items-center gap-1 rounded-full border border-cream-300 bg-cream-50 px-1.5 py-0.5">
                      <button
                        type="button"
                        onClick={() => decrementCart(item.id)}
                        className="rounded-full p-1 text-espresso-900 hover:bg-cream-200"
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[20px] text-center font-mono text-xs font-bold text-espresso-900">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => addToCart(item)}
                        className="rounded-full p-1 text-espresso-900 hover:bg-cream-200"
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-semibold text-rose-700 hover:underline"
                >
                  Clear entire basket
                </button>
              </div>
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-cream-200 bg-white p-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-espresso-700">
                <span>Item Subtotal</span>
                <span className="font-mono font-semibold">{formatInr(subtotal)}</span>
              </div>
              <div className="flex justify-between text-espresso-700">
                <span>Estimated GST ({profile.taxRatePercent}%)</span>
                <span className="font-mono font-semibold">{formatInr(gst)}</span>
              </div>
              <div className="flex justify-between border-t border-cream-200 pt-2 text-base font-bold text-espresso-900">
                <span>Estimated Total</span>
                <span className="font-mono text-saffron-600">{formatInr(estTotal)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onCheckout();
              }}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-saffron-500 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-saffron-600"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
