import { useMemo, useState } from 'react';
import { ArrowLeft, LogIn, LogOut, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { User } from 'firebase/auth';
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  StockStatus,
  WineCategory,
  WineItem,
  formatBaht,
} from '../data/wines';
import { WineImage } from './WineImage';

interface AdminPanelProps {
  wines: WineItem[];
  loading: boolean;
  user: User | null;
  isAdmin: boolean;
  authReady: boolean;
  authError: string;
  mutatingId: string | null;
  onClose: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenAddWine: () => void;
  onEditWine: (wine: WineItem) => void;
  onToggleStock: (wine: WineItem) => void;
  onDeleteWine: (wine: WineItem) => void;
}

export function AdminPanel({
  wines,
  loading,
  user,
  isAdmin,
  authReady,
  authError,
  mutatingId,
  onClose,
  onSignIn,
  onSignOut,
  onOpenAddWine,
  onEditWine,
  onToggleStock,
  onDeleteWine,
}: AdminPanelProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | WineCategory>('all');
  const [stockFilter, setStockFilter] = useState<'all' | StockStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const summary = useMemo(() => {
    const inStock = wines.filter((w) => w.stockStatus === 'in_stock').length;
    const outOfStock = wines.length - inStock;

    const byCategory = CATEGORY_ORDER.map((cat) => {
      const catWines = wines.filter((w) => w.category === cat);
      const catInStock = catWines.filter((w) => w.stockStatus === 'in_stock').length;
      return {
        category: cat,
        label: CATEGORY_LABELS[cat],
        total: catWines.length,
        inStock: catInStock,
        outOfStock: catWines.length - catInStock,
      };
    });

    return {
      total: wines.length,
      inStock,
      outOfStock,
      byCategory,
    };
  }, [wines]);

  const filteredWines = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...wines]
      .filter((w) => {
        if (categoryFilter !== 'all' && w.category !== categoryFilter) return false;
        if (stockFilter !== 'all' && w.stockStatus !== stockFilter) return false;
        if (!q) return true;
        return [w.name, w.producer, w.region, w.country, w.vintage, w.varietal]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        if (a.stockStatus !== b.stockStatus) {
          return a.stockStatus === 'in_stock' ? -1 : 1;
        }
        return (a.sortOrder ?? 1000) - (b.sortOrder ?? 1000);
      });
  }, [wines, search, categoryFilter, stockFilter]);

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Console Header */}
      <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-sm border-b border-line">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Menu</span>
            </button>
            <span className="text-line-strong" aria-hidden="true">|</span>
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-ink truncate">
              Inventory Console
            </h1>
          </div>

          {authReady && user && (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-ink-muted hover:text-ink border border-line hover:border-line-strong bg-surface rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-8 space-y-8">
        {!authReady ? (
          <div className="py-20 text-center text-sm text-ink-muted">Checking access...</div>
        ) : !isAdmin ? (
          <div className="max-w-md mx-auto mt-10 bg-surface border border-line rounded-sm p-8 text-center space-y-5">
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-semibold text-ink">Owner Access Only</h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                {user
                  ? `Signed in as ${user.email}. Please sign in with the shop owner account to view stock counts and manage bottles.`
                  : 'Sign in with the shop owner Google account to view stock counts, add or delete bottles, and update stock status.'}
              </p>
            </div>

            {authError && (
              <p className="text-xs text-burgundy font-medium" role="alert">
                {authError}
              </p>
            )}

            <div className="flex flex-col gap-2.5">
              {!user ? (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-burgundy hover:bg-burgundy-hover text-white text-sm font-medium rounded-sm transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>Sign in with Google</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="w-full px-4 py-2.5 bg-ink hover:bg-burgundy text-white text-sm font-medium rounded-sm transition-colors cursor-pointer"
                >
                  Switch Account
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-full px-4 py-2 text-xs text-ink-muted hover:text-ink transition-colors cursor-pointer"
              >
                Return to Wine Menu
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Top Action Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-ink-subtle">Signed in as {user?.email}</p>
                <p className="mt-0.5 text-sm text-ink-muted">
                  Live inventory counts and centralized stock controls.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenAddWine}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-burgundy hover:bg-burgundy-hover text-white text-sm font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Bottle</span>
              </button>
            </div>

            {/* Stock Totals Summary */}
            <section aria-label="Stock totals" className="grid grid-cols-3 bg-surface border border-line rounded-sm divide-x divide-line">
              <button
                type="button"
                onClick={() => setStockFilter('all')}
                className={`p-4 sm:p-5 text-left transition-colors cursor-pointer ${
                  stockFilter === 'all' ? 'bg-canvas/70' : 'hover:bg-canvas/40'
                }`}
              >
                <p className="text-xs text-ink-subtle">Total Bottles</p>
                <p className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-ink tabular-nums leading-none">
                  {summary.total}
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  setStockFilter((prev) => (prev === 'in_stock' ? 'all' : 'in_stock'))
                }
                className={`p-4 sm:p-5 text-left transition-colors cursor-pointer ${
                  stockFilter === 'in_stock' ? 'bg-canvas/70' : 'hover:bg-canvas/40'
                }`}
              >
                <p className="text-xs text-[#1E5631] font-medium">In Stock</p>
                <p className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#1E5631] tabular-nums leading-none">
                  {summary.inStock}
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  setStockFilter((prev) => (prev === 'out_of_stock' ? 'all' : 'out_of_stock'))
                }
                className={`p-4 sm:p-5 text-left transition-colors cursor-pointer ${
                  stockFilter === 'out_of_stock' ? 'bg-canvas/70' : 'hover:bg-canvas/40'
                }`}
              >
                <p className="text-xs text-ink-subtle">Out of Stock</p>
                <p className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-ink-subtle tabular-nums leading-none">
                  {summary.outOfStock}
                </p>
              </button>
            </section>

            {/* Counts by Category */}
            <section aria-label="Counts by category" className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xs font-medium text-ink-muted">In Stock by Category</h2>
                {categoryFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setCategoryFilter('all')}
                    className="inline-flex items-center gap-1 text-xs text-ink underline underline-offset-4 hover:text-burgundy cursor-pointer"
                  >
                    <span>Show all</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {summary.byCategory.map((item) => {
                  const active = categoryFilter === item.category;
                  return (
                    <button
                      key={item.category}
                      type="button"
                      onClick={() =>
                        setCategoryFilter((prev) =>
                          prev === item.category ? 'all' : item.category
                        )
                      }
                      className={`p-3.5 rounded-sm border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-surface border-ink'
                          : 'bg-surface border-line hover:border-line-strong'
                      }`}
                    >
                      <p className="text-xs text-ink-muted truncate">{item.label}</p>
                      <div className="mt-1.5 flex items-baseline justify-between gap-2">
                        <span
                          className={`text-xl font-semibold tabular-nums leading-none ${
                            item.inStock > 0 ? 'text-ink' : 'text-ink-subtle'
                          }`}
                        >
                          {item.inStock}
                        </span>
                        <span className="text-[11px] text-ink-subtle tabular-nums whitespace-nowrap">
                          {item.outOfStock > 0 ? `${item.outOfStock} out` : `${item.total} total`}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Management Filter Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2 border-t border-line">
              <div className="relative flex-1">
                <Search
                  className="w-3.5 h-3.5 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search bottles to manage..."
                  aria-label="Search bottles to manage"
                  className="w-full h-9 pl-8 pr-3 text-sm bg-surface border border-line rounded-sm text-ink placeholder:text-ink-subtle focus:border-burgundy"
                />
              </div>

              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value as 'all' | StockStatus)}
                aria-label="Filter stock status"
                className="h-9 px-3 text-sm bg-surface border border-line rounded-sm text-ink focus:border-burgundy cursor-pointer"
              >
                <option value="all">All Stock</option>
                <option value="in_stock">In Stock ({summary.inStock})</option>
                <option value="out_of_stock">Out of Stock ({summary.outOfStock})</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'all' | WineCategory)}
                aria-label="Filter category"
                className="h-9 px-3 text-sm bg-surface border border-line rounded-sm text-ink focus:border-burgundy cursor-pointer"
              >
                <option value="all">All Categories</option>
                {CATEGORY_ORDER.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            {/* Centralized Bottle Management List */}
            {loading ? (
              <div className="py-12 text-center border border-line bg-surface rounded-sm text-sm text-ink-muted">
                Loading inventory...
              </div>
            ) : filteredWines.length === 0 ? (
              <div className="py-12 text-center border border-line bg-surface rounded-sm px-6 space-y-3">
                <p className="text-sm text-ink-muted">No bottles match the current filter.</p>
                {wines.length === 0 ? (
                  <button
                    type="button"
                    onClick={onOpenAddWine}
                    className="px-4 py-2 bg-burgundy text-white text-xs font-medium rounded-sm cursor-pointer"
                  >
                    Add First Bottle
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setCategoryFilter('all');
                      setStockFilter('all');
                    }}
                    className="text-xs underline underline-offset-4 text-ink cursor-pointer"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            ) : (
              <div className="bg-surface border border-line rounded-sm divide-y divide-line overflow-hidden">
                {filteredWines.map((wine) => {
                  const isOut = wine.stockStatus === 'out_of_stock';
                  const isBusy = mutatingId === wine.id;
                  const confirmingDelete = confirmDeleteId === wine.id;

                  return (
                    <article
                      key={wine.id}
                      className={`flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4 p-3.5 sm:px-4 sm:py-3.5 transition-colors ${
                        isOut ? 'bg-canvas/75' : 'bg-surface'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 flex-1 min-w-0">
                        <div className="w-12 h-16 shrink-0 bg-transparent overflow-hidden">
                          <WineImage
                            src={wine.image}
                            alt={wine.name}
                            className={`w-full h-full object-contain object-center mix-blend-multiply ${
                              isOut ? 'opacity-40 grayscale' : ''
                            }`}
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-0.5">
                          <p className="text-[11px] text-ink-subtle truncate">
                            {CATEGORY_LABELS[wine.category]}
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span className="tabular-nums">{wine.vintage}</span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span className="tabular-nums">{formatBaht(wine.priceThb)}</span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span
                              className={`font-medium ${
                                isOut ? 'text-ink-subtle' : 'text-[#1E5631]'
                              }`}
                            >
                              {isOut ? 'Out of Stock' : 'In Stock'}
                            </span>
                          </p>
                          <h3
                            className={`font-display text-lg font-semibold leading-tight truncate ${
                              isOut ? 'text-ink-subtle' : 'text-ink'
                            }`}
                          >
                            {wine.name}
                          </h3>
                          <p className="text-xs text-ink-muted truncate">
                            {wine.producer} · {wine.region}, {wine.country}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0 pl-[62px] sm:pl-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onToggleStock(wine)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                            isOut
                              ? 'bg-[#1E5631] border-[#1E5631] text-white hover:bg-[#174426]'
                              : 'bg-surface border-line text-ink hover:border-line-strong'
                          }`}
                        >
                          {isBusy ? 'Saving...' : isOut ? 'Mark In Stock' : 'Mark Out'}
                        </button>

                        <button
                          type="button"
                          onClick={() => onEditWine(wine)}
                          aria-label={`Edit ${wine.name}`}
                          className="p-1.5 text-ink-muted hover:text-ink border border-line hover:border-line-strong bg-surface rounded-sm transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        {confirmingDelete ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => {
                                onDeleteWine(wine);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1.5 text-xs font-medium bg-burgundy hover:bg-burgundy-hover text-white rounded-sm whitespace-nowrap cursor-pointer disabled:opacity-50"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1.5 text-xs text-ink-muted hover:text-ink border border-line bg-surface rounded-sm whitespace-nowrap cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(wine.id)}
                            aria-label={`Delete ${wine.name}`}
                            className="p-1.5 text-ink-muted hover:text-burgundy border border-line hover:border-burgundy/40 bg-surface rounded-sm transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
