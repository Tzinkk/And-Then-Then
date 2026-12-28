/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import {
  User,
  browserPopupRedirectResolver,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { AddWineDrawer } from './components/AddWineDrawer';
import { AdminPanel } from './components/AdminPanel';
import { CatalogSection, SortOption } from './components/CatalogSection';
import { Header } from './components/Header';
import { WineDetailDrawer } from './components/WineDetailDrawer';
import {
  STARTER_WINES,
  StockStatus,
  WineCategory,
  WineFormInput,
  WineItem,
  sanitizeWineFields,
  slugifyWineId,
  wineFromFirestoreDoc,
  wineItemToFormInput,
} from './data/wines';
import {
  OWNER_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from './firebase';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState('');

  const [catalogSeeded, setCatalogSeeded] = useState<boolean | null>(null);
  const [dbWines, setDbWines] = useState<WineItem[]>([]);
  const [loadingWines, setLoadingWines] = useState(true);

  const [category, setCategory] = useState<'all' | WineCategory>('all');
  const [stockFilter, setStockFilter] = useState<'all' | StockStatus>('all');
  const [region, setRegion] = useState<string>('all');
  const [producer, setProducer] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [activeWineId, setActiveWineId] = useState<string | null>(null);
  const [addDrawerOpen, setAddDrawerOpen] = useState(false);
  const [editingWine, setEditingWine] = useState<WineItem | null>(null);
  const [savingWine, setSavingWine] = useState(false);
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const [showAdmin, setShowAdmin] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash === '#staff' : false
  );

  // Sync private inventory console route with URL hash (#staff)
  useEffect(() => {
    const syncHash = () => setShowAdmin(window.location.hash === '#staff');
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const openAdmin = () => {
    setActiveWineId(null);
    setShowAdmin(true);
  };

  const closeAdmin = () => {
    if (window.location.hash === '#staff') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setShowAdmin(false);
  };

  // Subscribe to Auth state & verify admin privileges
  useEffect(() => {
    return onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError('');

      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (nextUser.emailVerified && nextUser.email === OWNER_EMAIL) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(adminSnap.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
  }, []);

  // Read catalog sentinel doc once to know if Firestore has been initialized
  useEffect(() => {
    let active = true;
    getDoc(doc(db, 'meta', 'catalog'))
      .then((snap) => {
        if (!active) return;
        setCatalogSeeded(snap.exists() && snap.data()?.seeded === true);
      })
      .catch(() => {
        if (!active) return;
        setCatalogSeeded(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Real-time public catalog subscription (bounded with limit(100))
  useEffect(() => {
    const winesPath = 'wines';
    const q = query(collection(db, winesPath), where('visibility', '==', 'public'), limit(100));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((d) =>
          wineFromFirestoreDoc(d.id, d.data() as Record<string, unknown>)
        );
        setDbWines(items);
        if (items.length > 0) {
          setCatalogSeeded(true);
        }
        setLoadingWines(false);
      },
      (error) => {
        setLoadingWines(false);
        handleFirestoreError(error, OperationType.LIST, winesPath);
      }
    );
    return unsubscribe;
  }, []);

  const wines = catalogSeeded === true ? dbWines : dbWines.length > 0 ? dbWines : STARTER_WINES;
  const activeWine = activeWineId ? wines.find((w) => w.id === activeWineId) ?? null : null;

  const ensureCatalogSeeded = async (currentUser: User, skipId?: string) => {
    if (catalogSeeded === true || dbWines.length > 0) return;
    const batch = writeBatch(db);
    for (const starter of STARTER_WINES) {
      if (skipId && starter.id === skipId) continue;
      const fields = sanitizeWineFields(wineItemToFormInput(starter));
      batch.set(doc(db, 'wines', starter.id), {
        ...fields,
        visibility: 'public',
        sortOrder: starter.sortOrder ?? 10,
        createdBy: currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'meta', 'catalog'), {
      seeded: true,
      visibility: 'public',
      updatedAt: serverTimestamp(),
    });
    try {
      await batch.commit();
      setCatalogSeeded(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'wines');
    }
  };

  const handleSignIn = async () => {
    setAuthError('');
    try {
      // Keep the page URL clean of #staff while launching the OAuth popup handler
      if (window.location.hash === '#staff') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (code === 'auth/popup-blocked') {
        setAuthError('Popup was blocked by your browser. Please allow popups and try again.');
        return;
      }
      if (code === 'auth/unauthorized-domain') {
        setAuthError(
          `This domain (${window.location.hostname}) is not authorized in Firebase Console > Authentication > Settings > Authorized domains.`
        );
        return;
      }
      setAuthError(
        code
          ? `Sign-in failed (${code}). Try opening the app in a regular browser tab (not private mode).`
          : 'Sign-in could not be completed. Please try again.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSaveWine = async (input: WineFormInput, editingId?: string) => {
    if (!user || !isAdmin) return;
    setSavingWine(true);
    try {
      const sanitized = sanitizeWineFields(input);

      if (editingId) {
        if (catalogSeeded !== true && dbWines.length === 0) {
          await ensureCatalogSeeded(user);
        }
        const path = `wines/${editingId}`;
        try {
          await updateDoc(doc(db, 'wines', editingId), {
            ...sanitized,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      } else {
        if (catalogSeeded !== true && dbWines.length === 0) {
          await ensureCatalogSeeded(user);
        }
        const newId = slugifyWineId(sanitized.name, sanitized.vintage);
        const path = `wines/${newId}`;
        const nextSort =
          wines.reduce((max, item) => Math.max(max, item.sortOrder ?? 0), 0) + 1;
        try {
          await setDoc(doc(db, 'wines', newId), {
            ...sanitized,
            visibility: 'public',
            sortOrder: nextSort,
            createdBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }
    } finally {
      setSavingWine(false);
    }
  };

  const handleToggleStock = async (wine: WineItem) => {
    if (!user || !isAdmin) return;
    const nextStatus: StockStatus =
      wine.stockStatus === 'in_stock' ? 'out_of_stock' : 'in_stock';
    setMutatingId(wine.id);
    try {
      if (catalogSeeded !== true && dbWines.length === 0) {
        const batch = writeBatch(db);
        for (const starter of STARTER_WINES) {
          const fields = sanitizeWineFields(wineItemToFormInput(starter));
          batch.set(doc(db, 'wines', starter.id), {
            ...fields,
            stockStatus: starter.id === wine.id ? nextStatus : starter.stockStatus,
            visibility: 'public',
            sortOrder: starter.sortOrder ?? 10,
            createdBy: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        batch.set(doc(db, 'meta', 'catalog'), {
          seeded: true,
          visibility: 'public',
          updatedAt: serverTimestamp(),
        });
        try {
          await batch.commit();
          setCatalogSeeded(true);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `wines/${wine.id}`);
        }
      } else {
        try {
          await updateDoc(doc(db, 'wines', wine.id), {
            stockStatus: nextStatus,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `wines/${wine.id}`);
        }
      }
    } finally {
      setMutatingId(null);
    }
  };

  const handleDeleteWine = async (wine: WineItem) => {
    if (!user || !isAdmin) return;
    setMutatingId(wine.id);
    try {
      if (catalogSeeded !== true && dbWines.length === 0) {
        await ensureCatalogSeeded(user, wine.id);
      } else {
        try {
          await deleteDoc(doc(db, 'wines', wine.id));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `wines/${wine.id}`);
        }
      }
      if (activeWineId === wine.id) {
        setActiveWineId(null);
      }
    } finally {
      setMutatingId(null);
    }
  };

  const resetFilters = () => {
    setCategory('all');
    setStockFilter('all');
    setRegion('all');
    setProducer('all');
    setSearch('');
    setSortBy('featured');
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      {showAdmin ? (
        <AdminPanel
          wines={wines}
          loading={loadingWines}
          user={user}
          isAdmin={isAdmin}
          authReady={authReady}
          authError={authError}
          mutatingId={mutatingId}
          onClose={closeAdmin}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onOpenAddWine={() => {
            setEditingWine(null);
            setAddDrawerOpen(true);
          }}
          onEditWine={(wine) => {
            setEditingWine(wine);
            setAddDrawerOpen(true);
          }}
          onToggleStock={handleToggleStock}
          onDeleteWine={handleDeleteWine}
        />
      ) : (
        <>
          <Header />

          <main id="top" className="flex-1">
            <CatalogSection
              wines={wines}
              loading={loadingWines}
              category={category}
              stockFilter={stockFilter}
              region={region}
              producer={producer}
              search={search}
              sortBy={sortBy}
              onCategoryChange={setCategory}
              onStockFilterChange={setStockFilter}
              onRegionChange={(val) => {
                setRegion(val);
                setProducer('all');
              }}
              onClearProducer={() => setProducer('all')}
              onSearchChange={setSearch}
              onSortChange={setSortBy}
              onResetFilters={resetFilters}
              onSelectWine={(wine) => setActiveWineId(wine.id)}
            />
          </main>

          <div className="max-w-7xl w-full mx-auto px-5 sm:px-8 pt-6 pb-8 flex justify-end">
            <button
              type="button"
              onClick={openAdmin}
              aria-label="Staff inventory access"
              className="text-[11px] text-ink-subtle/45 hover:text-ink-muted transition-colors cursor-pointer select-none"
            >
              Staff
            </button>
          </div>

          <WineDetailDrawer wine={activeWine} onClose={() => setActiveWineId(null)} />
        </>
      )}

      <AddWineDrawer
        open={addDrawerOpen}
        editingWine={editingWine}
        existingWines={wines}
        saving={savingWine}
        onClose={() => {
          setAddDrawerOpen(false);
          setEditingWine(null);
        }}
        onSave={handleSaveWine}
        onRestockExisting={async (wine) => {
          if (wine.stockStatus === 'out_of_stock') {
            await handleToggleStock(wine);
          }
        }}
      />
    </div>
  );
}
