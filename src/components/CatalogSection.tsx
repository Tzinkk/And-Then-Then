import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  StockStatus,
  WineCategory,
  WineItem,
  formatBaht,
} from '../data/wines';
import { WineImage } from './WineImage';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'vintage-desc';

interface CatalogSectionProps {
  wines: WineItem[];
  loading: boolean;
  category: 'all' | WineCategory;
  stockFilter: 'all' | StockStatus;
  region: string;
  producer: string;
  search: string;
  sortBy: SortOption;
  onCategoryChange: (category: 'all' | WineCategory) => void;
  onStockFilterChange: (stock: 'all' | StockStatus) => void;
  onRegionChange: (region: string) => void;
  onClearProducer: () => void;
  onSearchChange: (search: string) => void;
  onSortChange: (sort: SortOption) => void;
  onResetFilters: () => void;
  onSelectWine: (wine: WineItem) => void;
}

const CATEGORIES: Array<'all' | WineCategory> = ['all', ...CATEGORY_ORDER];

export function CatalogSection({
  wines,
  loading,
  category,
  stockFilter,
  region,
  producer,
  search,
  sortBy,
  onCategoryChange,
  onStockFilterChange,
  onRegionChange,
  onClearProducer,
  onSearchChange,
  onSortChange,
  onResetFilters,
  onSelectWine,
}: CatalogSectionProps) {
  const [showFilters, setShowFilters] = useState(false);

  const activeFilterCount =
    (search.trim() !== '' ? 1 : 0) +
    (stockFilter !== 'all' ? 1 : 0) +
    (region !== 'all' ? 1 : 0) +
    (sortBy !== 'featured' ? 1 : 0);

  const regions = useMemo(
    () => Array.from(new Set(wines.map((w) => w.region))).sort((a, b) => a.localeCompare(b)),
    [wines]
  );

  const filteredWines = useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = wines.filter((w) => {
      if (category !== 'all' && w.category !== category) return false;
      if (stockFilter !== 'all' && w.stockStatus !== stockFilter) return false;
      if (region !== 'all' && w.region !== region) return false;
      if (producer !== 'all' && w.producer !== producer) return false;
      if (!query) return true;

      const searchable = [
        w.name,
        w.producer,
        w.region,
        w.subRegion,
        w.country,
        w.varietal,
        w.vintage,
        w.shortNote,
      ]
        .join(' ')
        .toLowerCase();

      return searchable.includes(query);
    });

    const compareWines = (a: WineItem, b: WineItem) => {
      if (sortBy === 'price-asc') return a.priceThb - b.priceThb;
      if (sortBy === 'price-desc') return b.priceThb - a.priceThb;
      if (sortBy === 'vintage-desc') {
        const va = a.vintage === 'NV' ? 9999 : Number(a.vintage);
        const vb = b.vintage === 'NV' ? 9999 : Number(b.vintage);
        return vb - va;
      }
      return (a.sortOrder ?? 1000) - (b.sortOrder ?? 1000);
    };

    return [...list].sort(compareWines);
  }, [wines, category, stockFilter, region, producer, search, sortBy]);

  const inStockWines = useMemo(
    () => filteredWines.filter((w) => w.stockStatus === 'in_stock'),
    [filteredWines]
  );

  const outOfStockWines = useMemo(
    () => filteredWines.filter((w) => w.stockStatus === 'out_of_stock'),
    [filteredWines]
  );

  const renderWineRow = (wine: WineItem) => {
    const isOut = wine.stockStatus === 'out_of_stock';

    return (
      <article
        key={wine.id}
        className={`group flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-5 p-3.5 sm:px-5 sm:py-4 transition-colors duration-200 ${
          isOut ? 'bg-canvas/75 hover:bg-canvas' : 'bg-surface hover:bg-canvas/45'
        }`}
      >
        {/* Left: compact thumbnail + core info */}
        <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 flex-1 min-w-0">
          <button
            type="button"
            onClick={() => onSelectWine(wine)}
            aria-label={`View details for ${wine.name}`}
            className="w-16 h-[86px] sm:w-[68px] sm:h-[90px] shrink-0 bg-transparent overflow-hidden cursor-pointer block border-0 shadow-none"
          >
            <WineImage
              src={wine.image}
              alt={`${wine.name} ${wine.vintage} by ${wine.producer}`}
              fallbackTitle={wine.name}
              className={`w-full h-full object-contain object-center mix-blend-multiply transition-all duration-300 ${
                isOut ? 'opacity-40 grayscale' : 'opacity-100 group-hover:scale-[1.05]'
              }`}
            />
          </button>

          <div className="min-w-0 flex-1 space-y-1">
            <p className={`text-[11px] truncate ${isOut ? 'text-ink-subtle/80' : 'text-ink-subtle'}`}>
              {CATEGORY_LABELS[wine.category]}
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="tabular-nums">{wine.vintage}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{wine.varietal || 'House Blend'}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="tabular-nums">{wine.abv}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className={`font-medium ${isOut ? 'text-ink-subtle' : 'text-[#1E5631]'}`}>
                {isOut ? 'Out of Stock' : 'In Stock'}
              </span>
            </p>

            <h3
              className={`font-display text-xl font-semibold leading-tight truncate ${
                isOut ? 'text-ink-subtle' : 'text-ink'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectWine(wine)}
                className="hover:text-burgundy transition-colors cursor-pointer text-left truncate max-w-full"
              >
                {wine.name}
              </button>
            </h3>

            <p className="text-xs text-ink-muted truncate">
              <span className={`font-medium ${isOut ? 'text-ink-subtle' : 'text-ink'}`}>
                {wine.producer}
              </span>
              <span className="mx-1.5 text-ink-subtle" aria-hidden="true">·</span>
              <span className={isOut ? 'text-ink-subtle' : ''}>
                {wine.subRegion ? `${wine.subRegion}, ` : ''}
                {wine.region}, {wine.country}
              </span>
            </p>

            <p
              className={`text-[12.5px] line-clamp-1 leading-snug pt-0.5 ${
                isOut ? 'text-ink-subtle' : 'text-ink-muted'
              }`}
            >
              {wine.shortNote}
            </p>
          </div>
        </div>

        {/* Right: Baht price + actions */}
        <div className="flex sm:flex-col xl:flex-row items-center sm:items-end xl:items-center justify-between gap-3 sm:gap-2 xl:gap-5 shrink-0 pl-[78px] sm:pl-0">
          <div className="sm:text-right shrink-0">
            <p
              className={`text-base sm:text-[17px] font-semibold tabular-nums leading-none ${
                isOut ? 'text-ink-subtle' : 'text-ink'
              }`}
            >
              {formatBaht(wine.priceThb)}
            </p>
            <p className="mt-1 text-[10.5px] text-ink-subtle tabular-nums whitespace-nowrap">
              {wine.volumeMl} ml
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectWine(wine)}
              className="px-3.5 py-1.5 text-xs font-medium text-ink hover:text-burgundy border border-line hover:border-line-strong bg-surface rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View details
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="catalog" className="max-w-7xl mx-auto px-5 sm:px-8 py-4 lg:py-6">
      {/* Category Tabs + Collapsible Filter Toggle */}
      <div className="py-3.5 border-b border-line space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Wine categories"
            className="flex items-center gap-1 overflow-x-auto"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat)}
                  className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-ink text-white'
                      : 'text-ink-muted hover:text-ink hover:bg-plinth'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showFilters || activeFilterCount > 0
                ? 'bg-surface border-ink text-ink'
                : 'bg-surface border-line text-ink-muted hover:text-ink hover:border-line-strong'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {showFilters ? 'Hide Filters' : 'Filters'}
              {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </span>
          </button>
        </div>

        {/* Collapsible Search, Stock, Region & Sort Bar */}
        {showFilters && (
          <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap items-stretch sm:items-center gap-2">
            <div className="relative flex-1 sm:min-w-[200px]">
              <Search
                className="w-3.5 h-3.5 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search wine, producer, region..."
                aria-label="Search wine, producer, or region"
                className="w-full h-9 pl-8 pr-3 text-sm bg-surface border border-line rounded-sm text-ink placeholder:text-ink-subtle focus:border-burgundy transition-colors"
              />
            </div>

            <select
              value={stockFilter}
              onChange={(e) => onStockFilterChange(e.target.value as 'all' | StockStatus)}
              aria-label="Filter by stock status"
              className="h-9 px-3 text-sm bg-surface border border-line rounded-sm text-ink focus:border-burgundy cursor-pointer"
            >
              <option value="all">All Stock</option>
              <option value="in_stock">In Stock</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>

            <select
              value={region}
              onChange={(e) => onRegionChange(e.target.value)}
              aria-label="Filter by region"
              className="h-9 px-3 text-sm bg-surface border border-line rounded-sm text-ink focus:border-burgundy cursor-pointer"
            >
              <option value="all">All Regions</option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Sort wines"
              className="h-9 px-3 text-sm bg-surface border border-line rounded-sm text-ink focus:border-burgundy cursor-pointer"
            >
              <option value="featured">Curated Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="vintage-desc">Vintage: Newest</option>
            </select>
          </div>
        )}
      </div>

      {/* Count & Active filter tags */}
      <div className="pt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
        <span className="tabular-nums">
          {loading
            ? 'Loading...'
            : `${filteredWines.length} ${filteredWines.length === 1 ? 'bottle' : 'bottles'}`}
        </span>

        {(producer !== 'all' ||
          region !== 'all' ||
          category !== 'all' ||
          stockFilter !== 'all' ||
          search.trim() !== '') && (
          <div className="flex flex-wrap items-center gap-4">
            {producer !== 'all' && (
              <button
                type="button"
                onClick={onClearProducer}
                className="inline-flex items-center gap-1 text-ink hover:text-burgundy transition-colors cursor-pointer"
              >
                <span>Producer: {producer}</span>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={onResetFilters}
              className="underline underline-offset-4 hover:text-ink transition-colors cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Compact Horizontal Wine Rows */}
      {loading ? (
        <div className="mt-4 py-14 text-center border border-line bg-surface rounded-sm text-sm text-ink-muted">
          Loading cellar list...
        </div>
      ) : filteredWines.length === 0 ? (
        <div className="mt-4 py-14 text-center border border-line bg-surface rounded-sm px-6">
          <h3 className="font-display text-2xl font-semibold text-ink">No matching bottles</h3>
          <p className="mt-1.5 text-sm text-ink-muted">
            {wines.length === 0
              ? 'No bottles are currently listed.'
              : 'Try clearing your filters or search term.'}
          </p>
          {wines.length > 0 && (
            <div className="mt-4 flex items-center justify-center">
              <button
                type="button"
                onClick={onResetFilters}
                className="px-4 py-2 text-sm font-medium bg-ink text-white hover:bg-burgundy rounded-sm transition-colors cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 space-y-8">
          {inStockWines.length > 0 && (
            <div className="bg-surface border border-line rounded-sm divide-y divide-line overflow-hidden">
              {inStockWines.map(renderWineRow)}
            </div>
          )}

          {outOfStockWines.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-line pb-2">
                <h3 className="text-xs font-medium tracking-wide uppercase text-ink-subtle">
                  Out of Stock
                </h3>
                <span className="text-xs text-ink-subtle tabular-nums">
                  {outOfStockWines.length} {outOfStockWines.length === 1 ? 'bottle' : 'bottles'}
                </span>
              </div>
              <div className="bg-canvas/75 border border-line rounded-sm divide-y divide-line overflow-hidden">
                {outOfStockWines.map(renderWineRow)}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
