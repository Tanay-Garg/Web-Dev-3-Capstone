import React, { useState } from 'react';
import { Icon } from './Icon';
import { ProductCard } from './ProductCard';
import { currency } from '../data/catalog';

export function Overlay({ children, onClose, className = '' }) {
  return <div className={`overlay ${className}`} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>{children}</div>;
}

export function ProductQuickView({ product, saved, onClose, onWish, onAdd }) {
  const [quantity, setQuantity] = useState(1);
  return <Overlay onClose={onClose} className="center-overlay"><section className="quick-view"><button className="close-overlay" onClick={onClose}><Icon name="close"/></button><div className="quick-image"><img src={product.image} alt={product.imageAlt || product.name}/>{product.badges?.[0] && <span>{product.badges[0]}</span>}</div><div className="quick-copy"><span className="product-brand">{product.brand || product.category}</span><h2>{product.name}</h2><div className="quick-rating"><Icon name="star" size={14} fill="currentColor"/> {Number(product.rating || 4.6).toFixed(1)} <small>({product.reviewCount || product.reviews || 0} reviews)</small></div><p>{product.description}</p><div className="quick-price"><b>{currency(product.price)}</b>{(product.compareAtPrice || product.oldPrice) && <del>{currency(product.compareAtPrice || product.oldPrice)}</del>}</div><div className="quick-actions"><div className="quantity-stepper"><button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Icon name="minus" size={15}/></button><b>{quantity}</b><button onClick={() => setQuantity(Math.min(product.stock || 20, quantity + 1))}><Icon name="plus" size={15}/></button></div><button className="primary-button" onClick={() => { onAdd(product, quantity); onClose(); }}>Add to cart <Icon name="bag" size={18}/></button></div><button className={`save-inline ${saved ? 'is-saved' : ''}`} onClick={() => onWish(product)}><Icon name="heart" size={17} fill={saved ? 'currentColor' : 'none'}/>{saved ? 'Saved for later' : 'Save for later'}</button><div className="quick-meta"><span><Icon name="truck" size={16}/> Ships in 1–3 days</span><span><Icon name="rotate" size={16}/> Easy 7-day returns</span></div></div></section></Overlay>;
}

const PROMO_CODES = {
  ONESTOP10: { type: 'percent', value: 10, label: '10% off' },
  GREEN15: { type: 'percent', value: 15, label: '15% off' },
  MART5: { type: 'percent', value: 5, label: '5% off' },
  GIFT26: { type: 'percent', value: 12, label: '12% off + priority pack' },
  SAVE200: { type: 'flat', value: 200, min: 999, label: '₹200 off' },
  FREESHIP: { type: 'ship', value: 0, label: 'Free delivery' }
};

export function CartDrawer({ cart, onClose, onQuantityChange, onCheckout, submitting }) {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [address, setAddress] = useState({ fullName: '', phone: '', addressLine: '', city: '', postalCode: '' });
  const [note, setNote] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const subtotal = cart.reduce((sum, line) => sum + line.quantity * line.product.price, 0);
  const promo = PROMO_CODES[appliedCode];
  const discount = promo?.type === 'percent' ? Math.round((subtotal * promo.value) / 100)
    : promo?.type === 'flat' && subtotal >= (promo.min || 0) ? promo.value : 0;
  const delivery = promo?.type === 'ship' || subtotal >= 999 ? 0 : 79;
  const grandTotal = Math.max(0, subtotal - discount + delivery);
  const applyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    const rule = PROMO_CODES[code];
    if (!rule) { setPromoError('Try a code from Spin & Save (e.g. ONESTOP10).'); return; }
    if (rule.min && subtotal < rule.min) { setPromoError(`Requires ${currency(rule.min)} minimum subtotal.`); return; }
    setPromoError('');
    setAppliedCode(code);
  };
  const submit = (event) => { event.preventDefault(); onCheckout({ items: cart.map((line) => ({ productId: line.product._id || line.product.id, quantity: line.quantity })), shippingAddress: address, paymentMethod: 'Cash on Delivery', note: appliedCode ? `${note ? `${note} · ` : ''}Promo: ${appliedCode}` : note }); };
  return <Overlay onClose={onClose}><aside className="drawer cart-drawer"><header className="drawer-header"><div><span className="mini-label"><i/> YOUR GOOD THINGS</span><h2>{checkoutOpen ? 'Delivery details' : `Cart (${cart.reduce((sum, line) => sum + line.quantity, 0)})`}</h2></div><button className="close-overlay" onClick={onClose}><Icon name="close"/></button></header>{cart.length === 0 ? <div className="drawer-empty"><span>◌</span><h3>Your cart is feeling light.</h3><p>There is plenty of good stuff waiting outside.</p><button className="outline-button" onClick={onClose}>Keep shopping <Icon name="arrow" size={16}/></button></div> : checkoutOpen ? <form className="checkout-details" onSubmit={submit}><div className="checkout-back"><button type="button" onClick={() => setCheckoutOpen(false)}>← Back to cart</button><span>Cash on Delivery available</span></div><label>FULL NAME<input required value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} placeholder="Name for delivery"/></label><label>PHONE NUMBER<input required value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} inputMode="numeric" placeholder="10-digit mobile number"/></label><label>ADDRESS<textarea required value={address.addressLine} onChange={(e) => setAddress({ ...address, addressLine: e.target.value })} placeholder="House / building, street and area"/></label><div className="double-field"><label>CITY<input required value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} placeholder="Your city"/></label><label>POSTAL CODE<input required value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} placeholder="PIN code"/></label></div><label>NOTE FOR THE PACKER <small>optional</small><input value={note} onChange={(e) => setNote(e.target.value)} maxLength="300" placeholder="A little note, if you need one"/></label><div className="checkout-total"><span>Order total</span><b>{currency(grandTotal)}</b></div><button className="primary-button full-width" disabled={submitting}>{submitting ? 'Placing order...' : 'Place order'} <Icon name="arrow" size={17}/></button><small className="checkout-note">This capstone checkout records an order. It does not charge a card.</small></form> : <><div className="cart-lines">{cart.map((line) => <div className="cart-line" key={line.product._id || line.product.id}><img src={line.product.image} alt=""/><div><b>{line.product.name}</b><small>{currency(line.product.price)}</small><div className="quantity-stepper"><button onClick={() => onQuantityChange(line.product, -1)}><Icon name="minus" size={14}/></button><b>{line.quantity}</b><button onClick={() => onQuantityChange(line.product, 1)}><Icon name="plus" size={14}/></button></div></div><strong>{currency(line.product.price * line.quantity)}</strong></div>)}</div><div className="cart-summary"><form className="promo-form" onSubmit={applyPromo}><input value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder="Promo code (e.g. ONESTOP10)"/><button type="submit">Apply</button></form>{promoError && <div className="promo-error">{promoError}</div>}{appliedCode && <div className="promo-applied"><span>Code <b>{appliedCode}</b> ({promo.label})</span><button type="button" onClick={() => { setAppliedCode(''); setPromoInput(''); }}>Remove</button></div>}<div><span>Subtotal</span><b>{currency(subtotal)}</b></div>{discount > 0 && <div className="promo-discount"><span>Promo discount</span><b>−{currency(discount)}</b></div>}<div><span>Delivery</span><b>{delivery ? currency(delivery) : 'Free'}</b></div>{subtotal < 999 && promo?.type !== 'ship' && <div className="delivery-nudge"><i style={{ width: `${Math.min(100, subtotal / 999 * 100)}%` }}/><span>Add {currency(999 - subtotal)} for free delivery</span></div>}<div className="cart-grand-total"><span>Total</span><b>{currency(grandTotal)}</b></div><button className="primary-button full-width" onClick={() => setCheckoutOpen(true)}>Checkout <Icon name="arrow" size={17}/></button><small>Secure checkout · Easy 7-day returns</small></div></>}</aside></Overlay>;
}

export function WishlistDrawer({ products, wishlist, onClose, onWish, onAdd, onOpen }) {
  const saved = wishlist.length ? wishlist : [];
  return <Overlay onClose={onClose}><aside className="drawer wishlist-drawer"><header className="drawer-header"><div><span className="mini-label"><i/> KEEP THESE CLOSE</span><h2>Saved things</h2></div><button className="close-overlay" onClick={onClose}><Icon name="close"/></button></header>{saved.length ? <div className="saved-grid">{saved.map((product) => <ProductCard key={product._id || product.id} product={product} inWishlist onWish={onWish} onAdd={onAdd} onOpen={onOpen}/>)}</div> : <div className="drawer-empty"><span>♡</span><h3>Nothing saved yet.</h3><p>Tap the heart on something you want to remember.</p><button className="outline-button" onClick={onClose}>Find something good <Icon name="arrow" size={16}/></button></div>}</aside></Overlay>;
}

export function OrdersDrawer({ orders, onClose }) {
  return <Overlay onClose={onClose}><aside className="drawer orders-drawer"><header className="drawer-header"><div><span className="mini-label"><i/> YOUR LITTLE PAPER TRAIL</span><h2>Orders</h2></div><button className="close-overlay" onClick={onClose}><Icon name="close"/></button></header>{orders.length ? <div className="orders-list">{orders.map((order) => <article className="order-card" key={order._id}><div className="order-card-top"><div><span>ORDER #{String(order._id).slice(-6).toUpperCase()}</span><b>{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</b></div><em className={`order-status status-${String(order.status).toLowerCase().replaceAll(' ', '-')}`}>{order.status}</em></div><div className="order-items-mini">{order.items.map((item, index) => <span key={index}>{item.quantity} × {item.name}</span>)}</div><div className="order-card-total"><span>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span><b>{currency(order.total)}</b></div><div className="order-progress"><i className="done"/><i className={['Processing', 'Packed', 'Out for delivery', 'Delivered'].includes(order.status) ? 'done' : ''}/><i className={['Out for delivery', 'Delivered'].includes(order.status) ? 'done' : ''}/><i className={order.status === 'Delivered' ? 'done' : ''}/></div></article>)}</div> : <div className="drawer-empty"><span>□</span><h3>No orders yet.</h3><p>Your first OneStop order will show up right here.</p></div>}</aside></Overlay>;
}
