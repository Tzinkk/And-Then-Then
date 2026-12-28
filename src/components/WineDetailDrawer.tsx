import { useEffect } from 'react';
import { X } from 'lucide-react';
import { CATEGORY_LABELS, WineItem, formatBaht } from '../data/wines';
import { WineImage } from './WineImage';

interface WineDetailDrawerProps {
  wine: WineItem | null;
  onClose: () => void;
}

function StructureMeter({ label, level }: { label: string; level: number }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs text-ink-muted w-20 shrink-0">{label}</span>
      <div className="flex items-center gap-1.5 flex-1" aria-label={`${label}: ${level} out of 5`}>
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            className={`h-1.5 flex-1 rounded-[1px] ${step <= level ? 'bg-burgundy' : 'bg-line'}`}
          />
        ))}
      </div>
      <span className="text-xs text-ink-subtle tabular-nums w-7 text-right shrink-0">
        {level}/5
      </span>
    </div>
  );
}

export function WineDetailDrawer({ wine, onClose }: WineDetailDrawerProps) {
  useEffect(() => {
    if (!wine) return;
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
  }, [wine, onClose]);

  if (!wine) return null;

  const isOut = wine.stockStatus === 'out_of_stock';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wine-drawer-title"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="fixed inset-0 bg-ink/40 backdrop-blur-[1px] animate-drawer-backdrop cursor-default"
      />

      <div className="relative z-10 w-full max-w-xl bg-surface h-full flex flex-col shadow-2xl animate-drawer-panel overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-line shrink-0">
          <p className="text-xs text-ink-muted truncate pr-4">
            {CATEGORY_LABELS[wine.category]}
            {wine.appellation ? (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                {wine.appellation}
              </>
            ) : null}
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span className="tabular-nums">{wine.vintage}</span>
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 -mr-1.5 text-ink-muted hover:text-ink transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Compact horizontal bottle header */}
          <div className="flex items-start gap-5">
            <div className="w-24 sm:w-28 aspect-[3/4] shrink-0 bg-plinth overflow-hidden rounded-sm">
              <WineImage
                src={wine.image}
                alt={`${wine.name} ${wine.vintage} bottle`}
                fallbackTitle={wine.name}
                className={`w-full h-full object-cover object-center ${
                  isOut ? 'opacity-45 grayscale' : ''
                }`}
              />
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <h2
                id="wine-drawer-title"
                className={`font-display text-2xl sm:text-[28px] font-semibold leading-[1.14] ${
                  isOut ? 'text-ink-subtle' : 'text-ink'
                }`}
              >
                {wine.name}
              </h2>
              <p className="text-sm font-medium text-ink">{wine.producer}</p>
              <p className="text-xs text-ink-muted">
                {wine.subRegion ? `${wine.subRegion}, ` : ''}
                {wine.region}, {wine.country}
              </p>

              <div className="pt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-ink-subtle tabular-nums">
                {wine.varietal && <span>{wine.varietal}</span>}
                <span>{wine.vintage}</span>
                <span>
                  {wine.volumeMl} ml · {wine.abv} ABV
                </span>
                <span className={`font-medium ${isOut ? 'text-ink-subtle' : 'text-[#1E5631]'}`}>
                  {isOut ? 'Out of Stock' : 'In Stock'}
                </span>
              </div>

              <p
                className={`pt-2 text-2xl font-semibold tabular-nums ${
                  isOut ? 'text-ink-subtle' : 'text-ink'
                }`}
              >
                {formatBaht(wine.priceThb)}
              </p>
            </div>
          </div>

          {/* Tasting Notes */}
          <section className="pt-5 border-t border-line space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5">
              <h3 className="font-display text-xl font-semibold text-ink">Tasting Notes</h3>
              {wine.tastingNotes.keyDescriptors.length > 0 && (
                <p className="text-xs text-ink-muted">
                  {wine.tastingNotes.keyDescriptors.join(' · ')}
                </p>
              )}
            </div>

            <div className="space-y-3 text-sm leading-relaxed">
              <p className="text-ink">{wine.shortNote}</p>
              {wine.tastingNotes.nose && (
                <div>
                  <p className="text-xs font-medium text-ink-subtle mb-0.5">Aroma</p>
                  <p className="text-ink">{wine.tastingNotes.nose}</p>
                </div>
              )}
              {wine.tastingNotes.palate && (
                <div>
                  <p className="text-xs font-medium text-ink-subtle mb-0.5">Palate</p>
                  <p className="text-ink">{wine.tastingNotes.palate}</p>
                </div>
              )}
              {wine.tastingNotes.finish && (
                <div>
                  <p className="text-xs font-medium text-ink-subtle mb-0.5">Finish</p>
                  <p className="text-ink">{wine.tastingNotes.finish}</p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-line/70 space-y-2.5">
              <StructureMeter label="Body" level={wine.structure.body} />
              <StructureMeter label="Acidity" level={wine.structure.acidity} />
              <StructureMeter
                label={wine.structure.tanninOrDrynessLabel}
                level={wine.structure.tanninOrDryness}
              />
            </div>
          </section>

          {/* Serving & Food Pairings */}
          {(wine.servingTemp || wine.decanting || wine.pairings.length > 0) && (
            <section className="pt-5 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <h3 className="font-display text-lg font-semibold text-ink">Serving &amp; Care</h3>
                {wine.servingTemp && (
                  <p className="text-sm text-ink-muted">
                    <span className="text-ink font-medium">Temperature: </span>
                    <span className="tabular-nums">{wine.servingTemp}</span>
                  </p>
                )}
                {wine.decanting && (
                  <p className="text-sm text-ink-muted leading-relaxed">
                    <span className="text-ink font-medium">Preparation: </span>
                    {wine.decanting}
                  </p>
                )}
              </div>

              {wine.pairings.length > 0 && (
                <div className="space-y-1.5">
                  <h3 className="font-display text-lg font-semibold text-ink">Food Pairings</h3>
                  <ul className="space-y-1 text-sm text-ink-muted">
                    {wine.pairings.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* Producer & Region */}
          {(wine.producerNote || wine.regionNote) && (
            <section className="pt-5 border-t border-line grid grid-cols-1 sm:grid-cols-2 gap-5">
              {wine.producerNote && (
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-semibold text-ink">Producer</h3>
                  <p className="text-xs font-medium text-ink">{wine.producer}</p>
                  <p className="text-sm text-ink-muted leading-relaxed">{wine.producerNote}</p>
                </div>
              )}
              {wine.regionNote && (
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-semibold text-ink">Region</h3>
                  <p className="text-xs font-medium text-ink">
                    {wine.subRegion ? `${wine.subRegion}, ` : ''}
                    {wine.region}, {wine.country}
                  </p>
                  <p className="text-sm text-ink-muted leading-relaxed">{wine.regionNote}</p>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
