import React, { useState } from 'react';
import { Icon } from './Icon';

const PRIZES = [
  { label: '10% OFF', code: 'ONESTOP10', detail: '10% off your cart total', color: '#0b4035', text: '#ffffff' },
  { label: 'FREE SHIP', code: 'FREESHIP', detail: 'Free delivery on any order', color: '#ccfb88', text: '#10251f' },
  { label: '₹200 OFF', code: 'SAVE200', detail: 'Flat ₹200 off orders ₹999+', color: '#14201d', text: '#ffffff' },
  { label: '15% OFF', code: 'GREEN15', detail: '15% off your entire order', color: '#e1f0dc', text: '#10251f' },
  { label: '5% OFF', code: 'MART5', detail: '5% off any order today', color: '#185446', text: '#ffffff' },
  { label: 'VIP PERK', code: 'GIFT26', detail: '12% off + priority packing', color: '#f1f0e9', text: '#10251f' }
];

export function SpinWheelModal({ open, onClose, onWinCode }) {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [won, setWon] = useState(() => {
    try { return JSON.parse(localStorage.getItem('onestop-perk') || 'null'); } catch { return null; }
  });
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const spin = () => {
    if (spinning) return;
    const index = Math.floor(Math.random() * PRIZES.length);
    const sliceDeg = 360 / PRIZES.length;
    const targetSliceCenter = index * sliceDeg + sliceDeg / 2;
    const extraTurns = 360 * 5;
    const nextRotation = rotation + extraTurns + (360 - targetSliceCenter - (rotation % 360));
    setSpinning(true);
    setCopied(false);
    setRotation(nextRotation);

    window.setTimeout(() => {
      const prize = PRIZES[index];
      setWon(prize);
      localStorage.setItem('onestop-perk', JSON.stringify(prize));
      onWinCode?.(prize.code);
      setSpinning(false);
    }, 3600);
  };

  const copyCode = () => {
    if (!won?.code) return;
    navigator.clipboard?.writeText(won.code).catch(() => {});
    setCopied(true);
  };

  const sliceGrad = PRIZES.map((p, i) => {
    const start = (i * 360) / PRIZES.length;
    const end = ((i + 1) * 360) / PRIZES.length;
    return `${p.color} ${start}deg ${end}deg`;
  }).join(', ');

  return (
    <div className="overlay center-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="spin-modal">
        <button className="close-overlay" onClick={onClose} aria-label="Close reward wheel"><Icon name="close" /></button>
        <span className="mini-label"><i /> ONESTOP PERK WHEEL</span>
        <h2>Spin &amp; unlock a <em>cart reward.</em></h2>
        <p>Every spin unlocks a real promo code you can apply directly inside your OneStop Mart cart.</p>

        <div className="wheel-stage">
          <div className="wheel-pointer" aria-hidden="true">▼</div>
          <div
            className="wheel-disc"
            style={{ background: `conic-gradient(${sliceGrad})`, transform: `rotate(${rotation}deg)` }}
          >
            {PRIZES.map((prize, idx) => {
              const angle = idx * (360 / PRIZES.length) + 30;
              return (
                <span
                  key={prize.code}
                  className="wheel-label"
                  style={{ transform: `rotate(${angle}deg) translateY(-92px)`, color: prize.text }}
                >
                  {prize.label}
                </span>
              );
            })}
            <div className="wheel-center">o<sup>+</sup></div>
          </div>
        </div>

        {won ? (
          <div className="won-box">
            <div>
              <small>UNLOCKED PERK</small>
              <b>{won.detail}</b>
            </div>
            <div className="won-code-row">
              <code>{won.code}</code>
              <button type="button" className="primary-button" onClick={copyCode}>
                {copied ? 'Copied!' : 'Copy code'}
              </button>
            </div>
          </div>
        ) : null}

        <button type="button" className="primary-button full-width" onClick={spin} disabled={spinning}>
          {spinning ? 'Spinning...' : won ? 'Spin again' : 'Spin the wheel'} <Icon name="spark" size={16} />
        </button>
      </section>
    </div>
  );
}
