import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Upload, X } from 'lucide-react';
import {
  BOTTLE_PRESETS,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  StockStatus,
  WINE_LIMITS,
  WineCategory,
  WineFormInput,
  WineItem,
  sanitizeImagePath,
  wineItemToFormInput,
} from '../data/wines';
import { WineImage } from './WineImage';

interface AddWineDrawerProps {
  open: boolean;
  editingWine: WineItem | null;
  existingWines: WineItem[];
  saving: boolean;
  onClose: () => void;
  onSave: (input: WineFormInput, editingId?: string) => Promise<void>;
  onRestockExisting: (wine: WineItem) => Promise<void>;
}

const EMPTY_FORM: WineFormInput = {
  name: '',
  vintage: '2022',
  category: 'red',
  producer: '',
  region: '',
  subRegion: '',
  country: 'France',
  appellation: '',
  varietal: '',
  volumeMl: 750,
  abv: '13.5%',
  priceThb: 2500,
  stockStatus: 'in_stock',
  servingTemp: '15–16°C',
  decanting: 'Ready to serve',
  image: BOTTLE_PRESETS[0].url,
  shortNote: '',
  nose: '',
  palate: '',
  finish: '',
  keyDescriptors: [],
  body: 3,
  acidity: 3,
  tanninOrDrynessLabel: 'Tannin',
  tanninOrDryness: 3,
  pairings: [],
  producerNote: '',
  regionNote: '',
};

async function compressUploadedImage(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = objectUrl;
    });

    const maxSizeAttempts = [520, 420, 340, 280];
    const qualities = [0.82, 0.72, 0.62, 0.52];

    for (let i = 0; i < maxSizeAttempts.length; i += 1) {
      const maxDim = maxSizeAttempts[i];
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
      const width = Math.max(1, Math.round((img.naturalWidth || maxDim) * scale));
      const height = Math.max(1, Math.round((img.naturalHeight || maxDim) * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Image compression is not supported in this browser.');
      }

      // Fill light gallery background so transparent PNGs stay clean
      ctx.fillStyle = '#ECEAE4';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      const dataUrl = canvas.toDataURL('image/jpeg', qualities[i]);
      if (dataUrl.length <= 160000) {
        return dataUrl;
      }
    }

    throw new Error('Image file is too large even after compression. Please try a smaller photo.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function AddWineDrawer({
  open,
  editingWine,
  existingWines,
  saving,
  onClose,
  onSave,
  onRestockExisting,
}: AddWineDrawerProps) {
  const [form, setForm] = useState<WineFormInput>(EMPTY_FORM);
  const [descriptorsText, setDescriptorsText] = useState('');
  const [pairingsText, setPairingsText] = useState('');
  const [error, setError] = useState('');
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [showUrlField, setShowUrlField] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingWine) {
      const next = wineItemToFormInput(editingWine);
      setForm(next);
      setDescriptorsText(next.keyDescriptors.join(', '));
      setPairingsText(next.pairings.join(', '));
      setShowUrlField(next.image.startsWith('https://'));
    } else {
      setForm(EMPTY_FORM);
      setDescriptorsText('');
      setPairingsText('');
      setShowUrlField(false);
    }
    setError('');
  }, [open, editingWine]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  const matchingExisting = useMemo(() => {
    if (editingWine) return null;
    const n = form.name.trim().toLowerCase();
    const p = form.producer.trim().toLowerCase();
    if (n.length < 3) return null;
    return (
      existingWines.find(
        (w) => w.name.toLowerCase() === n && (!p || w.producer.toLowerCase() === p)
      ) ?? null
    );
  }, [editingWine, existingWines, form.name, form.producer]);

  if (!open) return null;

  const update = <K extends keyof WineFormInput>(key: K, value: WineFormInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (JPG, PNG, or WebP).');
      return;
    }
    setError('');
    setProcessingPhoto(true);
    try {
      const dataUrl = await compressUploadedImage(file);
      update('image', dataUrl);
      setShowUrlField(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process selected photo.');
    } finally {
      setProcessingPhoto(false);
    }
  };

  const handleCategorySelect = (category: WineCategory) => {
    const isRedStyle = category === 'red' || category === 'natural_red';
    const presetForCat = BOTTLE_PRESETS.find((p) => {
      if (category === 'red' || category === 'natural_red') return p.category === 'red';
      if (category === 'white' || category === 'natural_white') return p.category === 'white';
      if (category === 'rose' || category === 'orange') return p.category === 'rose';
      return p.category === 'sparkling';
    });

    setForm((prev) => ({
      ...prev,
      category,
      tanninOrDrynessLabel: isRedStyle ? 'Tannin' : 'Dryness',
      image:
        !editingWine && BOTTLE_PRESETS.some((p) => p.url === prev.image) && presetForCat
          ? presetForCat.url
          : prev.image,
    }));
  };

  const isCustomUpload = form.image.startsWith('data:image/');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.producer.trim() || !form.region.trim() || !form.country.trim()) {
      setError('Please fill in Wine Name, Producer, Region, and Country.');
      return;
    }
    if (!form.shortNote.trim()) {
      setError('Please enter a short tasting note.');
      return;
    }
    if (
      !Number.isFinite(form.priceThb) ||
      form.priceThb <= 0 ||
      form.priceThb > WINE_LIMITS.PRICE_MAX
    ) {
      setError('Please enter a valid price in Baht.');
      return;
    }
    if (!sanitizeImagePath(form.image)) {
      setError('Upload a photo, choose a preset, or enter a valid https:// image URL.');
      return;
    }

    setError('');
    const payload: WineFormInput = {
      ...form,
      keyDescriptors: descriptorsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, WINE_LIMITS.LIST_MAX_ITEMS),
      pairings: pairingsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, WINE_LIMITS.LIST_MAX_ITEMS),
    };
    try {
      await onSave(payload, editingWine?.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save bottle. Please try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-wine-title"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="fixed inset-0 bg-ink/40 backdrop-blur-[1px] animate-drawer-backdrop cursor-default"
      />

      <div className="relative z-10 w-full max-w-xl bg-surface h-full flex flex-col shadow-2xl animate-drawer-panel overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-line shrink-0">
          <h2 id="add-wine-title" className="font-display text-2xl font-semibold text-ink">
            {editingWine ? 'Edit Bottle' : 'Add New Bottle'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 -mr-1.5 text-ink-muted hover:text-ink transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* Duplicate / Restock detection helper */}
            {matchingExisting && (
              <div className="p-3.5 bg-canvas border border-line rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-ink-muted">
                  <p className="font-medium text-ink">
                    {matchingExisting.name} ({matchingExisting.vintage}) already exists
                  </p>
                  <p className="mt-0.5">
                    Status:{' '}
                    {matchingExisting.stockStatus === 'out_of_stock'
                      ? 'Out of Stock — you can restock it directly instead of adding a duplicate.'
                      : 'Currently In Stock.'}
                  </p>
                </div>
                {matchingExisting.stockStatus === 'out_of_stock' && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={async () => {
                      await onRestockExisting(matchingExisting);
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-burgundy hover:bg-burgundy-hover text-white text-xs font-medium rounded-sm whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Mark In Stock</span>
                  </button>
                )}
              </div>
            )}

            {/* Bottle Photo Upload + Presets */}
            <div className="space-y-3">
              <label className="block text-xs font-medium text-ink-muted">Bottle Photo</label>

              <div className="flex items-center gap-4 p-3 bg-canvas border border-line rounded-sm">
                <div className="w-16 h-[86px] shrink-0 bg-plinth rounded-[2px] overflow-hidden border border-line">
                  <WineImage
                    src={form.image}
                    alt="Selected bottle preview"
                    className="w-full h-full object-cover object-center"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={processingPhoto}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-ink hover:bg-burgundy text-white text-xs font-medium rounded-sm transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {processingPhoto
                          ? 'Preparing...'
                          : isCustomUpload
                          ? 'Change Photo'
                          : 'Upload Photo'}
                      </span>
                    </button>

                    {isCustomUpload && (
                      <button
                        type="button"
                        onClick={() => update('image', BOTTLE_PRESETS[0].url)}
                        className="text-xs text-ink-muted hover:text-burgundy underline underline-offset-4 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-ink-subtle leading-snug">
                    Choose a photo from your device or camera. Automatically resized for fast
                    loading.
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-ink-subtle">
                  <span>Or choose a studio preset</span>
                  <button
                    type="button"
                    onClick={() => setShowUrlField((v) => !v)}
                    className="underline underline-offset-4 hover:text-ink cursor-pointer"
                  >
                    {showUrlField ? 'Hide URL' : 'Use image URL'}
                  </button>
                </div>

                <div className="grid grid-cols-6 gap-2">
                  {BOTTLE_PRESETS.map((preset) => {
                    const selected = form.image === preset.url;
                    return (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => {
                          update('image', preset.url);
                          setShowUrlField(false);
                        }}
                        title={preset.label}
                        className={`aspect-[3/4] rounded-[2px] overflow-hidden border transition-all cursor-pointer ${
                          selected
                            ? 'border-burgundy ring-1 ring-burgundy'
                            : 'border-line hover:border-line-strong opacity-80 hover:opacity-100'
                        }`}
                      >
                        <WineImage
                          src={preset.url}
                          alt={preset.label}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>

                {showUrlField && (
                  <input
                    type="url"
                    value={form.image.startsWith('https://') ? form.image : ''}
                    onChange={(e) => update('image', e.target.value)}
                    maxLength={WINE_LIMITS.IMAGE_MAX}
                    placeholder="https://example.com/bottle.jpg"
                    className="mt-1.5 w-full h-9 px-3 text-xs bg-canvas border border-line rounded-sm text-ink placeholder:text-ink-subtle focus:border-burgundy"
                  />
                )}
              </div>
            </div>

            {/* Core Identity */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-8 space-y-1">
                <label className="block text-xs font-medium text-ink-muted">Wine Name *</label>
                <input
                  type="text"
                  required
                  maxLength={WINE_LIMITS.NAME_MAX}
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  placeholder="e.g., Meursault Les Narvaux"
                  className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy"
                />
              </div>
              <div className="sm:col-span-4 space-y-1">
                <label className="block text-xs font-medium text-ink-muted">Vintage *</label>
                <input
                  type="text"
                  required
                  maxLength={WINE_LIMITS.VINTAGE_MAX}
                  value={form.vintage}
                  onChange={(e) => update('vintage', e.target.value)}
                  placeholder="2021 or NV"
                  className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink tabular-nums focus:border-burgundy"
                />
              </div>
            </div>

            {/* Category, Price, Stock */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-ink-muted">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => handleCategorySelect(e.target.value as WineCategory)}
                  className="w-full h-9 px-2.5 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy"
                >
                  {CATEGORY_ORDER.map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-ink-muted">Price (THB ฿) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={WINE_LIMITS.PRICE_MAX}
                  step={1}
                  value={form.priceThb || ''}
                  onChange={(e) => update('priceThb', Number(e.target.value))}
                  className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink tabular-nums focus:border-burgundy"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-ink-muted">Stock Status</label>
                <select
                  value={form.stockStatus}
                  onChange={(e) => update('stockStatus', e.target.value as StockStatus)}
                  className="w-full h-9 px-2.5 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy"
                >
                  <option value="in_stock">In Stock</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
              </div>
            </div>

            {/* Producer & Region */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-ink-muted">Producer *</label>
                <input
                  type="text"
                  required
                  maxLength={WINE_LIMITS.PRODUCER_MAX}
                  value={form.producer}
                  onChange={(e) => update('producer', e.target.value)}
                  placeholder="e.g., Domaine Vincent Girardin"
                  className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-ink-muted">Varietal</label>
                <input
                  type="text"
                  maxLength={WINE_LIMITS.VARIETAL_MAX}
                  value={form.varietal}
                  onChange={(e) => update('varietal', e.target.value)}
                  placeholder="e.g., Chardonnay"
                  className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-ink-muted">Region *</label>
                <input
                  type="text"
                  required
                  maxLength={WINE_LIMITS.REGION_MAX}
                  value={form.region}
                  onChange={(e) => update('region', e.target.value)}
                  placeholder="Burgundy"
                  className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-ink-muted">Sub-region</label>
                <input
                  type="text"
                  maxLength={WINE_LIMITS.SUB_REGION_MAX}
                  value={form.subRegion}
                  onChange={(e) => update('subRegion', e.target.value)}
                  placeholder="Meursault"
                  className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-ink-muted">Country *</label>
                <input
                  type="text"
                  required
                  maxLength={WINE_LIMITS.COUNTRY_MAX}
                  value={form.country}
                  onChange={(e) => update('country', e.target.value)}
                  placeholder="France"
                  className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy"
                />
              </div>
            </div>

            {/* Bottle Specs */}
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-ink-muted">Appellation</label>
                <input
                  type="text"
                  maxLength={WINE_LIMITS.APPELLATION_MAX}
                  value={form.appellation}
                  onChange={(e) => update('appellation', e.target.value)}
                  placeholder="AOC / DOCG"
                  className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-ink-muted">Volume (ml)</label>
                <input
                  type="number"
                  min={WINE_LIMITS.VOLUME_MIN}
                  max={WINE_LIMITS.VOLUME_MAX}
                  value={form.volumeMl}
                  onChange={(e) => update('volumeMl', Number(e.target.value))}
                  className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink tabular-nums focus:border-burgundy"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-ink-muted">ABV</label>
                <input
                  type="text"
                  maxLength={WINE_LIMITS.ABV_MAX}
                  value={form.abv}
                  onChange={(e) => update('abv', e.target.value)}
                  placeholder="13.5%"
                  className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink tabular-nums focus:border-burgundy"
                />
              </div>
            </div>

            {/* Short Tasting Note */}
            <div className="space-y-1">
              <label className="block text-xs font-medium text-ink-muted">
                Short Tasting Note *
              </label>
              <textarea
                required
                rows={2}
                maxLength={WINE_LIMITS.SHORT_NOTE_MAX}
                value={form.shortNote}
                onChange={(e) => update('shortNote', e.target.value)}
                placeholder="One-line summary shown on the wine list..."
                className="w-full p-2.5 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy resize-none"
              />
            </div>

            {/* Optional Tasting Details */}
            <details className="pt-2 border-t border-line group">
              <summary className="text-xs font-medium text-ink-muted hover:text-ink cursor-pointer select-none py-1">
                Optional Tasting Notes, Structure &amp; Pairings
              </summary>
              <div className="pt-3 space-y-3">
                <div className="space-y-1">
                  <label className="block text-xs text-ink-subtle">Aroma</label>
                  <textarea
                    rows={2}
                    maxLength={WINE_LIMITS.LONG_NOTE_MAX}
                    value={form.nose}
                    onChange={(e) => update('nose', e.target.value)}
                    className="w-full p-2.5 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy resize-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs text-ink-subtle">Palate</label>
                  <textarea
                    rows={2}
                    maxLength={WINE_LIMITS.LONG_NOTE_MAX}
                    value={form.palate}
                    onChange={(e) => update('palate', e.target.value)}
                    className="w-full p-2.5 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy resize-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs text-ink-subtle">Finish</label>
                  <textarea
                    rows={2}
                    maxLength={WINE_LIMITS.LONG_NOTE_MAX}
                    value={form.finish}
                    onChange={(e) => update('finish', e.target.value)}
                    className="w-full p-2.5 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy resize-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs text-ink-subtle">
                      Key Notes (comma separated)
                    </label>
                    <input
                      type="text"
                      value={descriptorsText}
                      onChange={(e) => setDescriptorsText(e.target.value)}
                      placeholder="Cherry, Rose, Oak"
                      className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs text-ink-subtle">
                      Food Pairings (comma separated)
                    </label>
                    <input
                      type="text"
                      value={pairingsText}
                      onChange={(e) => setPairingsText(e.target.value)}
                      placeholder="Roast duck, Mushroom pasta"
                      className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink focus:border-burgundy"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs text-ink-subtle">Body (1–5)</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={form.body}
                      onChange={(e) => update('body', Number(e.target.value))}
                      className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs text-ink-subtle">Acidity (1–5)</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={form.acidity}
                      onChange={(e) => update('acidity', Number(e.target.value))}
                      className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs text-ink-subtle">
                      {form.tanninOrDrynessLabel} (1–5)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={form.tanninOrDryness}
                      onChange={(e) => update('tanninOrDryness', Number(e.target.value))}
                      className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink tabular-nums"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs text-ink-subtle">Serving Temp</label>
                    <input
                      type="text"
                      maxLength={WINE_LIMITS.SERVING_TEMP_MAX}
                      value={form.servingTemp}
                      onChange={(e) => update('servingTemp', e.target.value)}
                      className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs text-ink-subtle">Preparation</label>
                    <input
                      type="text"
                      maxLength={WINE_LIMITS.DECANTING_MAX}
                      value={form.decanting}
                      onChange={(e) => update('decanting', e.target.value)}
                      className="w-full h-9 px-3 text-sm bg-canvas border border-line rounded-sm text-ink"
                    />
                  </div>
                </div>
              </div>
            </details>

            {error && <p className="text-xs text-burgundy font-medium">{error}</p>}
          </div>

          <div className="px-6 py-4 bg-canvas border-t border-line flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 h-10 text-sm text-ink-muted hover:text-ink border border-line bg-surface rounded-sm cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || processingPhoto}
              className="px-5 h-10 bg-burgundy hover:bg-burgundy-hover text-white text-sm font-medium rounded-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingWine ? 'Save Changes' : 'Add Bottle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
