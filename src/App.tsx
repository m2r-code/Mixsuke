import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Check,
  Clock,
  MapPin,
  Receipt,
  Search,
  ShoppingBag,
  Store,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { MENU_CATEGORIES, PRODUCTS, STORE_INFO } from './data/menu';
import {
  saveOrderToCloud,
  signInWithGoogle,
  signOutUser,
  subscribeAuth,
  subscribeUserOrders,
  updateOrderStatusInCloud,
} from './lib/firebase';
import {
  ActiveTab,
  CartItem,
  DeliveryType,
  MenuCategory,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  Product,
} from './types';
import {
  formatRupiah,
  generateOrderCode,
  openWhatsAppNotification,
} from './utils/format';
import { CartCheckoutView } from './components/CartCheckoutView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HistoryView } from './components/HistoryView';
import { OutletView } from './components/OutletView';
import {
  AndroidInstallBanner,
  OfflineIndicator,
  PWAInstallButton,
} from './components/PWAInstallButton';
import { ProductCard } from './components/ProductCard';
import { ProductDetailSheet } from './components/ProductDetailSheet';
import { ReceiptModal } from './components/ReceiptModal';

const CART_STORAGE_KEY = 'mixsuke_cart_v1';
const LOCAL_ORDERS_STORAGE_KEY = 'mixsuke_orders_v1';

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readStoredOrders(): OrderRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function MixsukeApp() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('menu');
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('semua');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [cart, setCart] = useState<CartItem[]>(readStoredCart);
  const [localOrders, setLocalOrders] = useState<OrderRecord[]>(readStoredOrders);
  const [cloudOrders, setCloudOrders] = useState<OrderRecord[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [receiptOrder, setReceiptOrder] = useState<OrderRecord | null>(null);
  const [receiptJustCreated, setReceiptJustCreated] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persist cart & local orders
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota error
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_ORDERS_STORAGE_KEY, JSON.stringify(localOrders));
    } catch {
      // ignore storage quota error
    }
  }, [localOrders]);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = subscribeAuth((currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // Firestore real-time order sync when signed in
  useEffect(() => {
    if (!user) {
      setCloudOrders([]);
      return;
    }
    const unsubscribe = subscribeUserOrders(
      user,
      (orders) => setCloudOrders(orders),
      (err) => {
        console.error('Gagal menyinkronkan riwayat cloud:', err.message);
      }
    );
    return unsubscribe;
  }, [user]);

  // Merge cloud orders and local orders deduplicated by orderCode
  const allOrders = useMemo(() => {
    const byCode = new Map<string, OrderRecord>();
    for (const o of localOrders) {
      byCode.set(o.orderCode, o);
    }
    for (const o of cloudOrders) {
      byCode.set(o.orderCode, o);
    }
    return Array.from(byCode.values()).sort(
      (a, b) => b.createdAtMs - a.createdAtMs
    );
  }, [localOrders, cloudOrders]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (selectedCategory !== 'semua' && p.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.subtitle || '').toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchTerm]);

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleAddToCart = (newItem: CartItem) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.cartKey === newItem.cartKey);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(50, updated[idx].quantity + newItem.quantity),
        };
        return updated;
      }
      return [...prev, newItem];
    });
    showToast(`${newItem.productName} (${newItem.variantName}) masuk keranjang`);
  };

  const handleUpdateQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleSubmitOrder = async (formData: {
    customerName: string;
    customerPhone: string;
    deliveryType: DeliveryType;
    deliveryAddress: string;
    paymentMethod: PaymentMethod;
    note: string;
  }) => {
    setIsSubmitting(true);
    try {
      const now = Date.now();
      const orderCode = generateOrderCode();
      const items = cart.slice(0, 20).map((item) => ({
        productId: item.productId,
        productName: item.productName,
        variantName: item.variantName,
        sweetness: item.sweetnessName,
        ...(item.note ? { note: item.note } : {}),
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.unitPrice * item.quantity,
      }));
      const itemCount = items.reduce((s, i) => s + i.quantity, 0);
      const totalAmount = items.reduce((s, i) => s + i.subtotal, 0);

      const newOrder: OrderRecord = {
        id: orderCode,
        orderCode,
        ownerId: user?.uid || 'local-device',
        customerName: formData.customerName,
        customerPhone: formData.customerPhone,
        deliveryType: formData.deliveryType,
        deliveryAddress: formData.deliveryAddress,
        paymentMethod: formData.paymentMethod,
        danaNumber: STORE_INFO.danaNumber,
        status: 'pending',
        note: formData.note,
        items,
        itemCount,
        totalAmount,
        createdAtMs: now,
        updatedAtMs: now,
        source: user ? 'cloud' : 'local',
      };

      // Always keep immediate local copy for offline reliability
      setLocalOrders((prev) => [newOrder, ...prev.slice(0, 99)]);

      // Trigger immediate WhatsApp notification to 089619774464 within user gesture
      openWhatsAppNotification(newOrder);

      setCart([]);
      setReceiptOrder(newOrder);
      setReceiptJustCreated(true);
      setActiveTab('riwayat');

      // Sync to Firestore in background if signed in
      if (user) {
        try {
          await saveOrderToCloud(newOrder);
        } catch (err) {
          console.error('Gagal menyimpan ke cloud, tersimpan secara lokal:', err);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateOrderStatus = async (
    order: OrderRecord,
    nextStatus: OrderStatus
  ) => {
    setLocalOrders((prev) =>
      prev.map((o) =>
        o.orderCode === order.orderCode
          ? { ...o, status: nextStatus, updatedAtMs: Date.now() }
          : o
      )
    );
    if (user && order.source === 'cloud') {
      try {
        await updateOrderStatusInCloud(order.id, nextStatus);
      } catch (err) {
        console.error('Gagal memperbarui status di cloud:', err);
      }
    }
    showToast(`Status pesanan ${order.orderCode} diperbarui`);
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      showToast('Berhasil masuk · Riwayat transaksi tersinkronisasi');
    } catch (err) {
      console.error('Google sign-in error:', err);
      showToast('Login Google dibatalkan atau gagal');
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    showToast('Keluar dari sinkronisasi akun Google');
  };

  const openPaketHemat = () => {
    const paket = PRODUCTS.find((p) => p.isPaketHemat);
    if (paket) setSelectedProduct(paket);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#18221A]">
      {/* Top Bar: strict 3-zone contract on desktop, compact 52px app bar on mobile */}
      <header className="sticky top-0 z-30 h-[56px] md:h-[64px] bg-white/95 backdrop-blur-md border-b border-[#E7E5DF]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#14532D] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Mixsuke
          </button>

          {/* Zone 2: 4 clean single-line nav links (desktop) */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A554C]"
          >
            {(
              [
                { id: 'menu', label: 'Menu' },
                { id: 'keranjang', label: 'Keranjang' },
                { id: 'riwayat', label: 'Riwayat' },
                { id: 'outlet', label: 'Outlet' },
              ] as { id: ActiveTab; label: string }[]
            ).map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveTab(nav.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  activeTab === nav.id
                    ? 'border-[#14532D] text-[#14532D] font-semibold'
                    : 'border-transparent hover:text-[#18221A]'
                }`}
              >
                {nav.label}
                {nav.id === 'riwayat' && allOrders.length > 0 && (
                  <span className="ml-1.5 text-xs text-[#7A847C] tabular-nums">
                    ({allOrders.length})
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('keranjang')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#14532D] text-white text-xs sm:text-sm font-semibold hover:bg-[#0F3F22] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>Keranjang</span>
              {cartItemCount > 0 && (
                <span className="font-mono text-xs bg-[#FACC15] text-[#18221A] font-bold px-1.5 py-0.5 rounded-md tabular-nums leading-none">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-24 md:pb-14">
        {activeTab === 'menu' && (
          <div className="space-y-8 sm:space-y-10">
            {/* Storefront Hero Section */}
            <section className="rounded-3xl bg-white border border-[#E7E5DF] overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                {/* Copy column */}
                <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5A665C]">
                      <span className="text-[#14532D] font-semibold">
                        {STORE_INFO.tagline}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{STORE_INFO.address}</span>
                    </div>

                    <h1
                      className="mt-3 text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#18221A] leading-[1.12] tracking-tight"
                      style={{ textWrap: 'balance' }}
                    >
                      Jagung Manis Hangat, Ketan Hitam &amp; Keju Melimpah.
                    </h1>

                    <p className="mt-3.5 text-sm sm:text-base text-[#4A554C] leading-relaxed max-w-xl">
                      Pesan Jasuke, Tansuke, hingga Paket Hemat Es Jeruk Peras langsung dari HP. Pilih varian rasa favorit Anda, bayar praktis ke DANA{' '}
                      <span className="font-mono font-semibold text-[#18221A]">
                        {STORE_INFO.danaNumber}
                      </span>
                      , dan cetak struk otomatis.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href="#katalog-menu"
                      className="min-h-[48px] px-5 py-3 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22] transition-colors inline-flex items-center justify-center whitespace-nowrap"
                    >
                      Pilih Menu &amp; Varian Rasa
                    </a>
                    <button
                      type="button"
                      onClick={openPaketHemat}
                      className="min-h-[48px] px-5 py-3 rounded-xl border border-[#DEDCD4] bg-[#FAFAF7] text-[#18221A] text-sm font-semibold hover:bg-[#F0EFE9] transition-colors inline-flex items-center justify-center whitespace-nowrap cursor-pointer"
                    >
                      Paket Hemat · Rp 12.000
                    </button>
                    <PWAInstallButton hero />
                  </div>
                </div>

                {/* Product Showcase column */}
                <div className="lg:col-span-5 bg-[#F4F3EC] p-6 sm:p-8 flex items-center justify-center relative min-h-[240px]">
                  <div className="grid grid-cols-2 gap-3 w-full max-w-sm items-center">
                    <div className="rounded-2xl bg-white/85 p-3 border border-[#E7E5DF]">
                      <img
                        src="./assets/aistudio/Jasuke_Original_6b342055.png"
                        alt="Jasuke Original Mixsuke"
                        referrerPolicy="no-referrer"
                        className="w-full h-32 sm:h-36 object-contain"
                      />
                      <div className="mt-2 text-center">
                        <div className="text-xs font-bold text-[#18221A]">
                          Jasuke Original
                        </div>
                        <div className="text-xs font-semibold text-[#14532D] tabular-nums">
                          Rp 8.000
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white/85 p-3 border border-[#E7E5DF]">
                      <img
                        src="./assets/aistudio/Jasuke_Ketan_Hitam_Dessert_Cup_e8a0b49c.png"
                        alt="Jasuke Ketan Hitam Mixsuke"
                        referrerPolicy="no-referrer"
                        className="w-full h-32 sm:h-36 object-contain"
                      />
                      <div className="mt-2 text-center">
                        <div className="text-xs font-bold text-[#18221A]">
                          Jasuke Ketan
                        </div>
                        <div className="text-xs font-semibold text-[#14532D] tabular-nums">
                          Rp 13.000
                        </div>
                      </div>
                    </div>

                    <div className="col-span-2 rounded-2xl bg-white/90 p-3 border border-[#E7E5DF] flex items-center gap-3">
                      <img
                        src="./assets/aistudio/Layered_Corn__Berry_Rice__and_Caramelized_Banana_Dessert_eedfbd21.png"
                        alt="Jasuke Komplit Ketan Hitam dan Pisang"
                        referrerPolicy="no-referrer"
                        className="w-24 h-16 object-contain shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#18221A]">
                          Jasuke Komplit
                        </div>
                        <div className="text-[11px] text-[#5A665C]">
                          Ketan hitam + pisang karamel + keju
                        </div>
                        <div className="text-xs font-bold text-[#14532D] mt-0.5 tabular-nums">
                          Rp 15.000
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Info Strip below Hero Split */}
              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#ECEAE3] border-t border-[#ECEAE3] bg-[#FCFCFA]">
                <div className="px-5 py-3.5 flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-[#14532D] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#18221A] truncate">
                      {STORE_INFO.address}
                    </div>
                    <div className="text-[11px] text-[#5A665C]">
                      Ambil di tempat atau antar sekitar Cilodong
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3.5 flex items-center gap-3">
                  <Wallet className="w-4 h-4 text-[#118EEA] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#18221A] font-mono">
                      DANA {STORE_INFO.danaNumber}
                    </div>
                    <div className="text-[11px] text-[#5A665C]">
                      Pembayaran cepat &amp; konfirmasi WhatsApp
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3.5 flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#14532D] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#18221A]">
                      {STORE_INFO.openHours}
                    </div>
                    <div className="text-[11px] text-[#5A665C]">
                      Disajikan hangat setiap pesanan
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Menu Catalog Section */}
            <section id="katalog-menu" className="space-y-5 scroll-mt-20">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#18221A]">
                    Daftar Menu Mixsuke
                  </h2>
                  <p className="mt-1 text-sm text-[#5A665C]">
                    Ketuk produk untuk melihat detail lengkap dan memilih varian rasa sebelum membeli.
                  </p>
                </div>

                <div className="relative w-full md:w-64">
                  <Search className="w-4 h-4 text-[#7A847C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari jasuke, tansuke, jeruk..."
                    className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-[#DEDCD4] bg-white text-sm text-[#18221A] placeholder:text-[#8B938C] focus:outline-none focus:border-[#14532D]"
                  />
                </div>
              </div>

              {/* Interactive Category Filter Segmented Bar */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {MENU_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#14532D] text-white'
                          : 'bg-white border border-[#E7E5DF] text-[#4A554C] hover:text-[#18221A] hover:border-[#C9C7BE]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              {/* Product Grid */}
              {filteredProducts.length === 0 ? (
                <div className="rounded-2xl bg-white border border-[#E7E5DF] p-10 text-center">
                  <p className="text-sm font-semibold text-[#18221A]">
                    Menu tidak ditemukan untuk pencarian &ldquo;{searchTerm}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedCategory('semua');
                    }}
                    className="mt-3 text-xs font-semibold text-[#14532D] hover:underline cursor-pointer"
                  >
                    Tampilkan semua menu
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelect={setSelectedProduct}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Android App Install Section */}
            <AndroidInstallBanner />
          </div>
        )}

        {activeTab === 'keranjang' && (
          <CartCheckoutView
            cart={cart}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onClearCart={handleClearCart}
            onGoToMenu={() => setActiveTab('menu')}
            onSubmitOrder={handleSubmitOrder}
            isSubmitting={isSubmitting}
          />
        )}

        {activeTab === 'riwayat' && (
          <HistoryView
            orders={allOrders}
            user={user}
            authLoading={authLoading}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onOpenReceipt={(order) => {
              setReceiptJustCreated(false);
              setReceiptOrder(order);
            }}
            onUpdateStatus={handleUpdateOrderStatus}
            onGoToMenu={() => setActiveTab('menu')}
          />
        )}

        {activeTab === 'outlet' && (
          <OutletView
            user={user}
            authLoading={authLoading}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
          />
        )}
      </main>

      {/* Desktop Quiet Footer */}
      <footer className="hidden md:block border-t border-[#E7E5DF] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between gap-6 text-xs text-[#5A665C]">
          <div>
            <span className="font-display font-bold text-[#14532D] text-sm">
              Mixsuke
            </span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{STORE_INFO.address}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono">DANA &amp; WA {STORE_INFO.danaNumber}</span>
          </div>
          <div className="flex items-center gap-4">
            <PWAInstallButton compact />
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar (Android-style thumb zone) */}
      <nav
        aria-label="Navigasi bawah"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E7E5DF] pb-safe"
      >
        <div className="grid grid-cols-4 h-[60px] items-center">
          {(
            [
              { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
              {
                id: 'keranjang',
                label: 'Keranjang',
                icon: ShoppingBag,
                count: cartItemCount,
              },
              {
                id: 'riwayat',
                label: 'Riwayat',
                icon: Receipt,
                count: allOrders.length > 0 ? allOrders.length : undefined,
              },
              { id: 'outlet', label: 'Outlet', icon: Store },
            ] as {
              id: ActiveTab;
              label: string;
              icon: React.ComponentType<{ className?: string }>;
              count?: number;
            }[]
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                  active ? 'text-[#14532D]' : 'text-[#6B766D]'
                }`}
              >
                <div className="relative">
                  <Icon
                    className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`}
                  />
                  {item.count !== undefined && item.count > 0 && item.id === 'keranjang' && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#14532D] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {item.count}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[10px] tracking-tight ${
                    active ? 'font-bold' : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Subtle Add-to-Cart Toast */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-40 rounded-xl bg-[#18221A] text-white px-4 py-3 shadow-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Check className="w-4 h-4 text-[#FACC15] shrink-0" />
            <span className="text-xs font-medium truncate">{toastMessage}</span>
          </div>
          {activeTab === 'menu' && cartItemCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setActiveTab('keranjang');
              }}
              className="text-xs font-bold text-[#FACC15] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Lihat ({cartItemCount})
            </button>
          )}
        </div>
      )}

      <OfflineIndicator />

      {/* Product Detail & Flavor Variant Bottom Sheet */}
      <ProductDetailSheet
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Order Receipt Preview + PDF / JPEG / WhatsApp Modal */}
      <ReceiptModal
        order={receiptOrder}
        justCreated={receiptJustCreated}
        onClose={() => {
          setReceiptOrder(null);
          setReceiptJustCreated(false);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MixsukeApp />
    </ErrorBoundary>
  );
}
