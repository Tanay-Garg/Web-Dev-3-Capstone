import React from 'react';
import { Icon } from './Icon';
import { currency } from '../data/catalog';

export function ProductCard({ product, inWishlist, onWish, onAdd, onOpen }) {
  return <article className="product-card reveal-item">
    <button className="product-image" onClick={() => onOpen(product)} aria-label={`View ${product.name}`}>
      <img src={product.image} alt={product.name} loading="lazy" />
      {product.badge && <span className="product-badge">{product.badge}</span>}
      <span className="view-product">Quick look <Icon name="arrow" size={15}/></span>
    </button>
    <button className={`heart-button ${inWishlist ? 'is-saved' : ''}`} onClick={() => onWish(product)} aria-label={inWishlist ? `Remove ${product.name} from saved items` : `Save ${product.name}`}><Icon name="heart" size={18} fill={inWishlist ? 'currentColor' : 'none'} /></button>
    <div className="product-copy">
      <span className="product-brand">{product.brand || 'ONESTOP SELECTS'}</span>
      <button className="product-name" onClick={() => onOpen(product)}>{product.name}</button>
      <div className="rating"><Icon name="star" size={12} fill="currentColor" strokeWidth={1.2}/><span>{Number(product.rating || 4.6).toFixed(1)}</span><small>({product.reviews || 0})</small></div>
      <div className="product-bottom"><div className="price"><b>{currency(product.price)}</b>{product.oldPrice && <del>{currency(product.oldPrice)}</del>}</div><button className="add-circle" onClick={() => onAdd(product)} aria-label={`Add ${product.name} to cart`}><Icon name="plus" size={18}/></button></div>
    </div>
  </article>;
}
