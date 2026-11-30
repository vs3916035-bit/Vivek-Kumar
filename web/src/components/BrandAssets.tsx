import React, { useState } from 'react';
import { MenuItem } from '../types';

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export const DemoBadge: React.FC<{ label?: string }> = ({ label = 'Sample Demo Data' }) => (
  <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-100/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900">
    {label}
  </span>
);

export const LajijLogo: React.FC<{
  logoDataUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ logoDataUrl, size = 'md' }) => {
  const dim =
    size === 'lg' ? 'h-14 w-14' : size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';

  if (logoDataUrl) {
    return (
      <img
        src={logoDataUrl}
        alt="LAJIJ BAKKERY Logo"
        className={`${dim} rounded-xl object-cover ring-2 ring-saffron-400/50 shadow-sm`}
      />
    );
  }

  return (
    <div
      className={`${dim} shrink-0 rounded-xl bg-gradient-to-br from-saffron-500 via-saffron-600 to-espresso-900 p-1.5 shadow-md ring-1 ring-saffron-400/40 flex items-center justify-center`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="h-full w-full text-cream-50" fill="none">
        <circle
          cx="32"
          cy="32"
          r="28"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <path
          d="M16 38C16 26.5 23 19 32 19C41 19 48 26.5 48 38H16Z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M23 30C24.5 26 27.8 24 32 24C36.2 24 39.5 26 41 30"
          stroke="#FF8C42"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path d="M13 42H51" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path
          d="M25 14C25 11.5 27 10 27 8M32 13C32 10.5 34 9 34 7M39 14C39 11.5 41 10 41 8"
          stroke="#FF8C42"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

export const VegBadge: React.FC<{ veg: boolean }> = ({ veg }) => (
  <span
    title={veg ? 'Pure Vegetarian' : 'Non-Vegetarian'}
    className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border ${
      veg ? 'border-emerald-700 bg-white' : 'border-rose-700 bg-white'
    }`}
  >
    <span className={`h-2 w-2 rounded-full ${veg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
  </span>
);

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = status.toLowerCase();
  let palette = 'bg-cream-200 text-espresso-900 border-cream-300';
  if (['completed', 'paid', 'confirmed', 'replied', 'active', 'owner'].includes(s)) {
    palette = 'bg-emerald-100 text-emerald-900 border-emerald-300';
  } else if (['preparing', 'ready', 'seated', 'out for delivery', 'manager'].includes(s)) {
    palette = 'bg-saffron-400/25 text-saffron-700 border-saffron-400';
  } else if (['placed', 'requested', 'pending', 'new'].includes(s)) {
    palette = 'bg-amber-100 text-amber-900 border-amber-300';
  } else if (['cancelled', 'refunded', 'inactive'].includes(s)) {
    palette = 'bg-rose-100 text-rose-900 border-rose-300';
  }
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${palette}`}
    >
      {status}
    </span>
  );
};

export const DishArtwork: React.FC<{
  item: Pick<MenuItem, 'name' | 'imageStyle' | 'photoUrl' | 'customImageUrl'>;
  className?: string;
}> = ({ item, className = 'h-44 w-full' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const src = item.customImageUrl || item.photoUrl;

  if (src && !imgFailed) {
    return (
      <div className={`${className} relative overflow-hidden bg-espresso-900`}>
        <img
          src={src}
          alt={item.name}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso-950/45 via-transparent to-transparent"
          aria-hidden="true"
        />
      </div>
    );
  }

  const themes: Record<
    MenuItem['imageStyle'],
    { bg: string; accent: string; label: string; glyph: React.ReactNode }
  > = {
    bakery: {
      bg: 'from-[#5A3219] via-[#9C4C16] to-[#E58D3B]',
      accent: '#FFF3DF',
      label: 'Oven Fresh Bake',
      glyph: (
        <g>
          <ellipse cx="60" cy="52" rx="34" ry="18" fill="#F8C471" stroke="#FFF9F2" strokeWidth="2.5" />
          <path d="M36 46C43 38 55 38 62 46M54 44C62 36 74 37 82 46" stroke="#873600" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ),
    },
    pastry: {
      bg: 'from-[#421C1D] via-[#8E3235] to-[#DF7A44]',
      accent: '#FFEBD6',
      label: 'Patisserie Craft',
      glyph: (
        <g>
          <path d="M32 62L60 32L88 62H32Z" fill="#FAD7A0" stroke="#FFF9F2" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="60" cy="27" r="6" fill="#E74C3C" stroke="#FFF9F2" strokeWidth="2" />
        </g>
      ),
    },
    tandoor: {
      bg: 'from-[#3D160B] via-[#A93226] to-[#E67E22]',
      accent: '#FFEDD5',
      label: 'Clay Tandoor',
      glyph: (
        <g>
          <ellipse cx="60" cy="58" rx="32" ry="13" fill="#2B1810" stroke="#FFF9F2" strokeWidth="2" />
          <rect x="40" y="42" width="12" height="12" rx="3" fill="#F39C12" stroke="#FFF9F2" strokeWidth="1.5" />
          <rect x="55" y="40" width="12" height="12" rx="3" fill="#E74C3C" stroke="#FFF9F2" strokeWidth="1.5" />
          <rect x="70" y="43" width="11" height="11" rx="3" fill="#F5B041" stroke="#FFF9F2" strokeWidth="1.5" />
        </g>
      ),
    },
    biryani: {
      bg: 'from-[#3A240B] via-[#8A5A0A] to-[#D97706]',
      accent: '#FEF3C7',
      label: 'Sealed Handi Dum',
      glyph: (
        <g>
          <path d="M34 46C34 62 46 69 60 69C74 69 86 62 86 46H34Z" fill="#D35400" stroke="#FFF9F2" strokeWidth="2.5" />
          <path d="M38 45C46 39 74 39 82 45" fill="#F9E79F" stroke="#FFF9F2" strokeWidth="2" />
        </g>
      ),
    },
    chaat: {
      bg: 'from-[#283618] via-[#606C38] to-[#DDA15E]',
      accent: '#FEFAE0',
      label: 'Bihari Street Craft',
      glyph: (
        <g>
          <circle cx="48" cy="52" r="11" fill="#E59866" stroke="#FFF9F2" strokeWidth="2" />
          <circle cx="68" cy="54" r="11" fill="#DC7633" stroke="#FFF9F2" strokeWidth="2" />
          <circle cx="58" cy="42" r="10" fill="#F0B27A" stroke="#FFF9F2" strokeWidth="2" />
        </g>
      ),
    },
    chai: {
      bg: 'from-[#2B1810] via-[#6E3B23] to-[#C46D28]',
      accent: '#FDF2E9',
      label: 'Kulhad Brew',
      glyph: (
        <g>
          <path d="M44 42H76L71 67H49L44 42Z" fill="#C87F49" stroke="#FFF9F2" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M51 34C51 30 54 28 54 24M60 34C60 30 63 28 63 24M69 34C69 30 72 28 72 24" stroke="#FFCC80" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ),
    },
  };

  const theme = themes[item.imageStyle] ?? themes.bakery;

  return (
    <div
      className={`${className} relative overflow-hidden bg-gradient-to-br ${theme.bg} flex items-center justify-center select-none`}
    >
      <svg viewBox="0 0 120 84" className="h-28 w-40 drop-shadow-md" aria-hidden="true">
        {theme.glyph}
      </svg>
      <span
        className="absolute bottom-2.5 left-3 rounded-full bg-espresso-950/60 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase backdrop-blur-sm"
        style={{ color: theme.accent }}
      >
        {theme.label}
      </span>
    </div>
  );
};
