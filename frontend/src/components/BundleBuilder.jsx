import React, { useMemo, useState } from 'react';
import { Icon } from './Icon';
import { currency } from '../data/catalog';

const VIBES = [
  { id: 'desk', label: 'Desk Upgrade', categories: ['electronics', 'home-decor', 'everyday-essentials'], note: 'Focus, light and tidy essentials.' },
  { id: 'sunday', label: 'Sunday Reset', categories: ['beauty-cosmetics', 'home-decor', 'kitchen-dining'], note: 'Slow mornings and soft corners.' },
  { id: 'family', label: 'Family & Fun', categories: ['toys-games', 'everyday-essentials', 'kitchen-dining'], note: 'Playtime meets practical picks.' },
  { id: 'out', label: 'Out & About', categories: ['fashion-accessories', 'electronics', 'kitchen-dining'], note: 'Ready for commutes and day trips.' }
];

export function BundleBuilder({ products, onAddBundle, onOpenProduct }) {
  const [vibeId, setVibeId] = useState('desk');
  const [budget, setBudget] = useState(6500);
  const [seed, setSeed] = useState(0);

  const activeVibe = VIBES.find((v) => v.id === vibeId) || VIBES[0];

  const bundle = useMemo(() => {
    const picks = [];
    let running = 0;
    const perSlotCap = Math.max(800, Math.round(budget / 2.2));

    activeVibe.categories.forEach((catId, slotIdx) => {
      const pool = products.filter((p) => {
        const pCat = String(p.category || '').toLowerCase();
        return pCat === catId || pCat.includes(catId.split('-')[0]);
      });
      const fallbackPool = pool.length ? pool : products;
      const affordable = fallbackPool.filter((p) => p.price <= perSlotCap);
      const candidates = affordable.length ? affordable : fallbackPool;
      if (candidates.length) {
        const chosen = candidates[(seed + slotIdx) % candidates.length];
        if (!picks.some((item) => (item._id || item.id) === (chosen._id || chosen.id))) {
          picks.push(chosen);
          running += Number(chosen.price || 0);
        }
      }
    });

    while (picks.length < 3 && products.length > picks.length) {
      const extra = products[(seed + picks.length) % products.length];
      if (!picks.some((item) => (item._id || item.id) === (extra._id || extra.id))) {
        picks.push(extra);
        running += Number(extra.price || 0);
      } else {
        break;
      }
    }

    const bundleDiscount = Math.round(running * 0.1);
    return { items: picks, total: running, discounted: running - bundleDiscount, saved: bundleDiscount };
  }, [products, activeVibe, budget, seed]);

  if (!products.length) return null;

  return (
    <section className="bundle-studio" id="bundle-studio">
      <div className="bundle-head">
        <div>
          <span className="eyebrow-light"><i /> SMART BUNDLE BUILDER</span>
          <h2>Build your <em>three-item</em> stop.</h2>
          <p>Pick a mood and a budget. We pair three real products across departments with an instant 10% bundle preview.</p>
        </div>
        <div className="bundle-controls">
          <div className="vibe-pills" role="tablist" aria-label="Bundle mood">
            {VIBES.map((vibe) => (
              <button
                key={vibe.id}
                type="button"
                className={vibeId === vibe.id ? 'vibe-pill active' : 'vibe-pill'}
                onClick={() => { setVibeId(vibe.id); setSeed(0); }}
              >
                {vibe.label}
              </button>
            ))}
          </div>
          <label className="budget-slider">
            <div>
              <span>TARGET BUDGET</span>
              <b>{currency(budget)}</b>
            </div>
            <input
              type="range"
              min="2000"
              max="10000"
              step="500"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
            />
          </label>
        </div>
      </div>

      <div className="bundle-stage">
        <div className="bundle-cards">
          {bundle.items.map((item, idx) => (
            <article className="bundle-card" key={item._id || item.id || idx}>
              <button type="button" className="bundle-thumb" onClick={() => onOpenProduct(item)}>
                <img src={item.image} alt={item.name} loading="lazy" />
                <span>0{idx + 1}</span>
              </button>
              <div className="bundle-card-copy">
                <small>{item.categoryName || item.category}</small>
                <button type="button" onClick={() => onOpenProduct(item)}>{item.name}</button>
                <b>{currency(item.price)}</b>
              </div>
            </article>
          ))}
        </div>

        <aside className="bundle-summary">
          <span className="mini-label"><i /> {activeVibe.label.toUpperCase()}</span>
          <p>{activeVibe.note}</p>
          <div className="bundle-math">
            <div><span>Regular total</span><del>{currency(bundle.total)}</del></div>
            <div><span>Bundle savings (10%)</span><em>−{currency(bundle.saved)}</em></div>
            <div className="bundle-final"><span>Bundle estimate</span><b>{currency(bundle.discounted)}</b></div>
          </div>
          <div className="bundle-actions">
            <button type="button" className="hero-primary" onClick={() => onAddBundle(bundle.items)}>
              Add all 3 to cart <Icon name="bag" size={16} />
            </button>
            <button type="button" className="bundle-shuffle" onClick={() => setSeed((s) => s + 1)}>
              <Icon name="rotate" size={15} /> Shuffle picks
            </button>
          </div>
          <small className="bundle-tip">Tip: Use code <b>ONESTOP10</b> in your cart for 10% off.</small>
        </aside>
      </div>
    </section>
  );
}
