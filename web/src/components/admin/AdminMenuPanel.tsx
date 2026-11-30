import React, { useState } from 'react';
import {
  Check,
  Edit3,
  FileSpreadsheet,
  History,
  ImagePlus,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEFAULT_RESTAURANT_ID, MENU_CATEGORIES } from '../../data/seedData';
import { extractMenuFromUpload } from '../../services/serverOperations';
import { ImportedMenuDraft, MenuCategory, MenuItem } from '../../types';
import { DemoBadge, DishArtwork, formatInr, VegBadge } from '../BrandAssets';

const EMPTY_DISH: MenuItem = {
  id: '',
  restaurantId: DEFAULT_RESTAURANT_ID,
  name: '',
  hindiName: '',
  category: 'Artisanal Bakery',
  description: '',
  price: 150,
  imageStyle: 'bakery',
  portionSize: '1 Serving',
  ingredients: ['Fresh Chef Selection'],
  allergens: [],
  veg: true,
  available: true,
  popular: false,
  prepTimeMinutes: 15,
  spiceLevel: 'Mild',
};

export const AdminMenuPanel: React.FC = () => {
  const {
    menu,
    menuVersions,
    profile,
    saveMenuItem,
    deleteMenuItem,
    bulkAdjustPrices,
    publishImportedMenu,
    createMenuSnapshot,
    restoreMenuVersion,
    notify,
  } = useApp();

  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [bulkPct, setBulkPct] = useState<number>(5);
  const [importDrafts, setImportDrafts] = useState<ImportedMenuDraft[]>([]);
  const [importSource, setImportSource] = useState('');
  const [importNotice, setImportNotice] = useState('');
  const [importFileName, setImportFileName] = useState('');
  const [publishMode, setPublishMode] = useState<'replace' | 'append'>('replace');
  const [extracting, setExtracting] = useState(false);
  const [versionLabel, setVersionLabel] = useState(`v${menuVersions.length + 1}.0 Seasonal`);
  const [snapshotName, setSnapshotName] = useState('');
  const [snapshotNotes, setSnapshotNotes] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExtracting(true);
    setImportFileName(file.name);
    try {
      const result = await extractMenuFromUpload(file);
      setImportDrafts(result.drafts);
      setImportSource(result.sourceLabel);
      setImportNotice(result.notice);
      notify(result.notice);
    } finally {
      setExtracting(false);
      e.target.value = '';
    }
  };

  const handleDishImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditing({ ...editing, customImageUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar: Add Dish & Bulk Pricing */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cream-200 bg-white p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-bold text-espresso-900">
              Menu Catalog ({menu.length} Dishes)
            </h2>
            {menu.some((m) => m.isDemoData) && <DemoBadge label="Contains Demo Dishes" />}
          </div>
          <p className="text-xs text-espresso-700">
            Active Menu Version:{' '}
            <span className="font-bold text-saffron-600">{profile.activeMenuVersion}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 rounded-xl border border-cream-300 bg-cream-50 px-2.5 py-1.5">
            <span className="text-xs font-bold text-espresso-800">Bulk %:</span>
            <input
              type="number"
              value={bulkPct}
              onChange={(e) => setBulkPct(Number(e.target.value))}
              className="w-14 rounded-lg border border-cream-300 bg-white px-2 py-1 text-center font-mono text-xs"
            />
            <button
              type="button"
              onClick={() => bulkAdjustPrices(bulkPct)}
              className="rounded-lg bg-espresso-900 px-2.5 py-1 text-xs font-bold text-white hover:bg-saffron-600"
            >
              Apply All
            </button>
          </div>

          <button
            type="button"
            onClick={() => setEditing({ ...EMPTY_DISH, restaurantId: profile.restaurantId })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-saffron-500 px-4 py-2 text-xs font-bold text-white hover:bg-saffron-600"
          >
            <Plus className="h-4 w-4" /> Add New Dish
          </button>
        </div>
      </div>

      {/* Add/Edit Dish Modal Inline Card */}
      {editing && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!editing.name.trim()) return;
            await saveMenuItem(editing);
            setEditing(null);
          }}
          className="animate-scale-in rounded-3xl border-2 border-saffron-400 bg-white p-6 shadow-lg"
        >
          <div className="flex items-center justify-between border-b border-cream-200 pb-3">
            <h3 className="font-display text-lg font-bold text-espresso-900">
              {editing.id ? `Edit ${editing.name}` : 'Create New Menu Item'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-bold text-espresso-700 hover:text-rose-600"
            >
              Cancel
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                Dish Name *
              </label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                Hindi Name
              </label>
              <input
                type="text"
                value={editing.hindiName}
                onChange={(e) => setEditing({ ...editing, hindiName: e.target.value })}
                className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                Category
              </label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value as MenuCategory })
                }
                className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              >
                {MENU_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                Price (₹) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={editing.price}
                onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
                className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                Portion Size
              </label>
              <input
                type="text"
                value={editing.portionSize}
                onChange={(e) => setEditing({ ...editing, portionSize: e.target.value })}
                className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                Custom Food Photo
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-saffron-400 bg-cream-50 px-3 py-2 text-xs font-bold text-saffron-700">
                <ImagePlus className="h-4 w-4" />
                {editing.customImageUrl ? 'Replace Photo' : 'Upload Photo'}
                <input type="file" accept="image/*" onChange={handleDishImageUpload} className="hidden" />
              </label>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1 block text-xs font-bold uppercase text-espresso-700">
                Description
              </label>
              <input
                type="text"
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-4 text-xs font-bold text-espresso-900">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={editing.veg}
                  onChange={(e) => setEditing({ ...editing, veg: e.target.checked })}
                />
                Pure Veg
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={editing.available}
                  onChange={(e) => setEditing({ ...editing, available: e.target.checked })}
                />
                Available
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={editing.popular}
                  onChange={(e) => setEditing({ ...editing, popular: e.target.checked })}
                />
                Featured Bestseller
              </label>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-espresso-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-saffron-500"
            >
              Save Menu Item
            </button>
          </div>
        </form>
      )}

      {/* Menu Catalog List */}
      <div className="grid gap-4 md:grid-cols-2">
        {menu.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3.5 rounded-2xl border border-cream-200 bg-white p-3.5 shadow-sm"
          >
            <DishArtwork item={item} className="h-20 w-20 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <VegBadge veg={item.veg} />
                <h4 className="truncate font-bold text-espresso-900">{item.name}</h4>
              </div>
              <p className="text-xs text-espresso-700/80">
                {item.category} · {item.available ? 'In Stock' : 'Sold Out'}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => saveMenuItem({ ...item, price: Math.max(10, item.price - 10) })}
                  className="rounded-lg border border-cream-300 px-2 py-0.5 font-mono text-xs font-bold hover:bg-cream-100"
                >
                  -₹10
                </button>
                <span className="font-mono text-sm font-bold text-saffron-600">
                  {formatInr(item.price)}
                </span>
                <button
                  type="button"
                  onClick={() => saveMenuItem({ ...item, price: item.price + 10 })}
                  className="rounded-lg border border-cream-300 px-2 py-0.5 font-mono text-xs font-bold hover:bg-cream-100"
                >
                  +₹10
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => setEditing(item)}
                className="rounded-lg border border-cream-300 p-2 text-espresso-800 hover:bg-cream-100"
                aria-label={`Edit ${item.name}`}
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => deleteMenuItem(item.id)}
                className="rounded-lg border border-rose-200 p-2 text-rose-700 hover:bg-rose-50"
                aria-label={`Delete ${item.name}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* AI-Powered Menu Reading, Extraction & Replace Preview */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="flex items-center gap-2 font-display text-xl font-bold text-espresso-900">
              <Sparkles className="h-5 w-5 text-saffron-600" />
              AI-Powered Menu Extraction (PDF, Excel, CSV &amp; Images)
            </h3>
            <p className="mt-1 text-xs text-espresso-700">
              Upload any menu document. CSVs parse live; PDF/Excel/Images invoke your server-side AI
              Cloud Function (keeping API keys private) or stage editable demo extraction rows.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-espresso-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-saffron-500">
            <Upload className="h-4 w-4" />
            {extracting ? 'Extracting Menu...' : 'Upload PDF / Excel / CSV / Image'}
            <input
              type="file"
              accept=".csv,.txt,.xlsx,.xls,.pdf,image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {importDrafts.length > 0 && (
          <div className="mt-5 rounded-2xl border border-saffron-300 bg-cream-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-saffron-700">
                  <FileSpreadsheet className="h-4 w-4" /> Extraction Preview · {importSource} (
                  {importFileName})
                </p>
                <p className="mt-0.5 text-xs text-espresso-700">{importNotice}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={publishMode}
                  onChange={(e) => setPublishMode(e.target.value as 'replace' | 'append')}
                  className="rounded-xl border border-cream-300 bg-white px-3 py-1.5 text-xs font-bold text-espresso-900"
                >
                  <option value="replace">Replace Complete Active Menu (Archive Old)</option>
                  <option value="append">Append to Active Menu</option>
                </select>
                <input
                  type="text"
                  value={versionLabel}
                  onChange={(e) => setVersionLabel(e.target.value)}
                  placeholder="Version label"
                  className="rounded-xl border border-cream-300 bg-white px-3 py-1.5 text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={async () => {
                    await publishImportedMenu(
                      importDrafts,
                      importSource,
                      importFileName,
                      versionLabel,
                      publishMode
                    );
                    setImportDrafts([]);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Check className="h-4 w-4" /> Publish Menu
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              {importDrafts.map((draft) => (
                <div
                  key={draft.tempId}
                  className="grid items-center gap-2 rounded-xl border border-cream-200 bg-white p-2.5 sm:grid-cols-12"
                >
                  <input
                    type="checkbox"
                    checked={draft.selected}
                    onChange={(e) =>
                      setImportDrafts((prev) =>
                        prev.map((d) =>
                          d.tempId === draft.tempId ? { ...d, selected: e.target.checked } : d
                        )
                      )
                    }
                    className="h-4 w-4 accent-saffron-600 sm:col-span-1"
                  />
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) =>
                      setImportDrafts((prev) =>
                        prev.map((d) =>
                          d.tempId === draft.tempId ? { ...d, name: e.target.value } : d
                        )
                      )
                    }
                    className="rounded-lg border border-cream-200 px-2.5 py-1 text-xs font-bold sm:col-span-3"
                  />
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setImportDrafts((prev) =>
                        prev.map((d) =>
                          d.tempId === draft.tempId
                            ? { ...d, category: e.target.value as MenuCategory }
                            : d
                        )
                      )
                    }
                    className="rounded-lg border border-cream-200 px-2 py-1 text-xs sm:col-span-3"
                  >
                    {MENU_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setImportDrafts((prev) =>
                        prev.map((d) =>
                          d.tempId === draft.tempId ? { ...d, veg: !d.veg } : d
                        )
                      )
                    }
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold sm:col-span-2 ${
                      draft.veg
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {draft.veg ? 'Veg' : 'Non-Veg'}
                  </button>
                  <input
                    type="number"
                    value={draft.price}
                    onChange={(e) =>
                      setImportDrafts((prev) =>
                        prev.map((d) =>
                          d.tempId === draft.tempId ? { ...d, price: Number(e.target.value) } : d
                        )
                      )
                    }
                    className="rounded-lg border border-cream-200 px-2.5 py-1 font-mono text-xs font-bold sm:col-span-2"
                  />
                  <span className="text-right font-mono text-[11px] font-semibold text-saffron-700 sm:col-span-1">
                    {Math.round(draft.confidence * 100)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Menu Version History & Rollback */}
      <div className="rounded-3xl border border-cream-200 bg-white p-6 shadow-sm">
        <h3 className="flex items-center gap-2 font-display text-xl font-bold text-espresso-900">
          <History className="h-5 w-5 text-saffron-600" />
          Menu Version History &amp; Instant Rollback
        </h3>
        <p className="mt-1 text-xs text-espresso-700">
          Replacing the active menu automatically archives the previous menu here so nothing is lost.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <input
            type="text"
            value={snapshotName}
            onChange={(e) => setSnapshotName(e.target.value)}
            placeholder="Snapshot label (e.g. v2.1 Winter)"
            className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-xs"
          />
          <input
            type="text"
            value={snapshotNotes}
            onChange={(e) => setSnapshotNotes(e.target.value)}
            placeholder="Change notes"
            className="flex-1 rounded-xl border border-cream-300 bg-cream-50 px-3 py-2 text-xs"
          />
          <button
            type="button"
            onClick={async () => {
              await createMenuSnapshot(
                snapshotName.trim() || `v${menuVersions.length + 1}.0 Snapshot`,
                snapshotNotes.trim() || 'Saved live catalog snapshot'
              );
              setSnapshotName('');
              setSnapshotNotes('');
            }}
            className="rounded-xl bg-espresso-900 px-4 py-2 text-xs font-bold text-white hover:bg-saffron-500"
          >
            Save Snapshot
          </button>
        </div>

        <div className="mt-4 space-y-2.5">
          {menuVersions.map((ver) => (
            <div
              key={ver.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cream-200 bg-cream-50 p-3.5"
            >
              <div>
                <p className="text-sm font-bold text-espresso-900">
                  {ver.versionLabel}{' '}
                  <span className="ml-1 text-xs font-normal text-espresso-700">
                    ({ver.itemCount} items · {ver.sourceType})
                  </span>
                </p>
                <p className="text-xs text-espresso-700">{ver.notes}</p>
              </div>
              <button
                type="button"
                onClick={() => restoreMenuVersion(ver)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 bg-white px-3 py-1.5 text-xs font-bold text-espresso-900 hover:bg-saffron-500 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Restore Menu
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
