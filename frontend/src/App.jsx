import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, firebaseReady } from './lib/firebase';
import { api } from './lib/api';
import { demoCategories, demoProducts } from './data/catalog';
import { AuthPage } from './pages/AuthPage';
import { Storefront } from './pages/Storefront';
import { AdminDashboard } from './pages/AdminDashboard';
import { CartDrawer, OrdersDrawer, ProductQuickView, WishlistDrawer } from './components/StoreOverlays';
import { Icon } from './components/Icon';

const authPaths = new Set(['/signup', '/login', '/admin/login']);
const byId = (item) => item?._id || item?.id;

function normalizeCategory(category) {
  return { ...category, id: category.id || category.slug || category._id, color: category.color || category.accent || '#DDE9DD', eyebrow: category.eyebrow || category.description || 'Good things for daily life' };
}
function normalizeProduct(product, categories) {
  const matched = categories.find((category) => category.name?.toLowerCase() === String(product.category || '').toLowerCase() || category.id === product.category || category.slug === product.category);
  return { ...product, id: product.id || product._id, category: matched?.id || product.category, categoryName: matched?.name || product.category, oldPrice: product.oldPrice || product.compareAtPrice || null, reviews: product.reviews ?? product.reviewCount ?? 0, badge: product.badge || product.badges?.[0] || '' };
}

export default function App() {
  const [route, setRoute] = useState(() => window.location.pathname === '/' ? '/signup' : window.location.pathname);
  const [notice, setNotice] = useState('');
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [role, setRole] = useState('customer');
  const [loadingAuth, setLoadingAuth] = useState(firebaseReady);
  const [categories, setCategories] = useState(demoCategories);
  const [products, setProducts] = useState(demoProducts);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem('onestop-cart') || '[]'); } catch { return []; } });
  const [overlay, setOverlay] = useState('');
  const [activeProduct, setActiveProduct] = useState(null);
  const [toast, setToast] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useCallback((path, options = {}) => {
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    setRoute(path);
    setNotice(options.justRegistered ? 'Your account is ready. Log in with the email and password you just created.' : '');
  }, []);
  const showToast = useCallback((message) => setToast(message), []);
  const loadCatalog = useCallback(async () => {
    try {
      const fetchedCategories = (await api.categories()).map(normalizeCategory);
      const fetchedProducts = (await api.products()).map((product) => normalizeProduct(product, fetchedCategories));
      if (fetchedCategories.length) setCategories(fetchedCategories);
      if (fetchedProducts.length) setProducts(fetchedProducts);
      return fetchedCategories.length ? fetchedCategories : demoCategories;
    } catch {
      showToast('Showing the OneStop preview catalogue while the API connects.');
      return demoCategories;
    }
  }, [showToast]);
  const loadAccount = useCallback(async (categoryList = demoCategories) => {
    try {
      const [saved, previousOrders] = await Promise.all([api.wishlist(), api.orders()]);
      setWishlist(saved.map((product) => normalizeProduct(product, categoryList)));
      setOrders(previousOrders);
    } catch { setWishlist([]); setOrders([]); }
  }, []);

  useEffect(() => { localStorage.setItem('onestop-cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { const pop = () => setRoute(window.location.pathname === '/' ? '/signup' : window.location.pathname); window.addEventListener('popstate', pop); return () => window.removeEventListener('popstate', pop); }, []);
  useEffect(() => { if (!toast) return undefined; const timer = window.setTimeout(() => setToast(''), 3800); return () => window.clearTimeout(timer); }, [toast]);
  useEffect(() => { if (!firebaseReady || !auth) { setLoadingAuth(false); return undefined; }
    return onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user || null);
      if (!user) { setProfile(null); setRole('customer'); setWishlist([]); setOrders([]); if (!authPaths.has(window.location.pathname)) navigate('/signup'); setLoadingAuth(false); return; }
      try {
        await api.syncProfile(user.displayName || '');
        const response = await api.me();
        setProfile(response.user || response);
        setRole(response.user?.role || response.role || 'customer');
      } catch { setProfile({ name: user.displayName || user.email?.split('@')[0], email: user.email, role: 'customer' }); setRole('customer'); }
      setLoadingAuth(false);
    });
  }, [navigate]);
  useEffect(() => {
    if (!firebaseUser) return;
    loadCatalog().then((loadedCategories) => loadAccount(loadedCategories));
  }, [firebaseUser, loadCatalog, loadAccount]);
  useEffect(() => { if (firebaseUser && route === '/login') navigate('/shop'); }, [firebaseUser, route, navigate]);

  const customer = useMemo(() => ({ name: profile?.name || firebaseUser?.displayName || firebaseUser?.email?.split('@')[0] || 'Shopper', email: profile?.email || firebaseUser?.email || '' }), [profile, firebaseUser]);
  const addToCart = (product, amount = 1) => { setCart((current) => { const existing = current.find((line) => byId(line.product) === byId(product)); if (existing) return current.map((line) => byId(line.product) === byId(product) ? { ...line, quantity: Math.min((product.stock || 20), line.quantity + amount) } : line); return [...current, { product, quantity: amount }]; }); showToast(`${product.name} is in your cart.`); };
  const changeQuantity = (product, difference) => setCart((current) => current.map((line) => byId(line.product) === byId(product) ? { ...line, quantity: line.quantity + difference } : line).filter((line) => line.quantity > 0));
  const toggleWishlist = async (product) => { const key = byId(product); try { const result = await api.toggleWishlist(key); setWishlist((result.wishlist || []).map((item) => normalizeProduct(item, categories))); showToast(result.saved ? 'Saved for your next visit.' : 'Removed from your saved things.'); } catch { setWishlist((current) => current.some((item) => byId(item) === key) ? current.filter((item) => byId(item) !== key) : [...current, product]); showToast('Saved locally while the API reconnects.'); } };
  const openProduct = (product) => { setActiveProduct(product); setOverlay('product'); };
  const checkout = async (payload) => { setSubmitting(true); try { const order = await api.createOrder(payload); setOrders((current) => [order, ...current]); setCart([]); setOverlay(''); showToast(`Order #${String(order._id).slice(-6).toUpperCase()} is confirmed.`); await loadCatalog(); } catch (error) { showToast(error.message); } finally { setSubmitting(false); } };
  const signedIn = ({ firebaseUser: user, profile: savedProfile, role: savedRole }) => { setFirebaseUser(user); setProfile(savedProfile); setRole(savedRole); navigate(savedRole === 'admin' && route === '/admin/login' ? '/admin' : '/shop'); showToast(`Welcome back, ${(savedProfile.name || user.displayName || 'shopper').split(' ')[0]}.`); };
  const signOutUser = async () => { if (auth) await signOut(auth); setCart([]); navigate('/signup'); showToast('You are logged out. See you next time.'); };

  if (loadingAuth) return <div className="auth-loading-screen"><span className="brand-orb">o<sup>+</sup></span><p>Opening OneStop Mart...</p></div>;
  if (!firebaseUser) return <AuthPage mode={route === '/admin/login' ? 'admin' : route === '/login' ? 'login' : 'signup'} onNavigate={navigate} onSignedIn={signedIn} notice={notice}/>;
  if (route === '/admin' && role === 'admin') return <AdminDashboard onExit={() => navigate('/shop')}/>;

  return <><Storefront user={customer} role={role} products={products} categories={categories} cart={cart} wishlist={wishlist} onAdd={addToCart} onWish={toggleWishlist} onOpenProduct={openProduct} onOpenCart={() => setOverlay('cart')} onOpenWishlist={() => setOverlay('wishlist')} onSignOut={signOutUser} onAdmin={() => navigate('/admin')} onOrders={() => setOverlay('orders')}/>{overlay === 'product' && activeProduct && <ProductQuickView product={activeProduct} saved={wishlist.some((item) => byId(item) === byId(activeProduct))} onClose={() => setOverlay('')} onWish={toggleWishlist} onAdd={addToCart}/>} {overlay === 'cart' && <CartDrawer cart={cart} onClose={() => setOverlay('')} onQuantityChange={changeQuantity} onCheckout={checkout} submitting={submitting}/>} {overlay === 'wishlist' && <WishlistDrawer wishlist={wishlist} onClose={() => setOverlay('')} onWish={toggleWishlist} onAdd={addToCart} onOpen={openProduct}/>} {overlay === 'orders' && <OrdersDrawer orders={orders} onClose={() => setOverlay('')}/>} {toast && <div className="toast-message"><Icon name="spark" size={16}/>{toast}<button onClick={() => setToast('')}><Icon name="close" size={14}/></button></div>}</>;
}
