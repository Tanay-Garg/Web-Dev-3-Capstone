import React, { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { auth, firebaseReady } from '../lib/firebase';
import { api } from '../lib/api';
import { Icon } from '../components/Icon';

export function AuthPage({ mode, onNavigate, onSignedIn, notice }) {
  const isSignUp = mode === 'signup';
  const isAdmin = mode === 'admin';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const change = (event) => setForm((old) => ({ ...old, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!firebaseReady || !auth) { setError('Add your Firebase Web App values to frontend/.env before using authentication.'); return; }
    setPending(true);
    try {
      if (isSignUp) {
        const credential = await createUserWithEmailAndPassword(auth, form.email.trim(), form.password);
        await updateProfile(credential.user, { displayName: form.name.trim() });
        await api.syncProfile(form.name.trim()).catch(() => {});
        await signOut(auth);
        onNavigate('/login', { justRegistered: true });
        return;
      }
      const credential = await signInWithEmailAndPassword(auth, form.email.trim(), form.password);
      const token = await credential.user.getIdToken(true);
      if (!token) throw new Error('Could not confirm your sign-in session.');
      await api.syncProfile(credential.user.displayName || '').catch(() => {});
      const profile = isAdmin
        ? await api.me()
        : await api.me().catch(() => ({ user: { role: 'customer', name: credential.user.displayName || credential.user.email?.split('@')[0] } }));
      const role = profile.user?.role || profile.role || 'customer';
      if (isAdmin && role !== 'admin') {
        await signOut(auth);
        throw new Error('This account does not have access to the OneStop Mart admin desk.');
      }
      onSignedIn({ firebaseUser: credential.user, profile: profile.user || profile, role });
    } catch (caught) {
      const code = caught?.code || '';
      const friendly = code.includes('email-already') ? 'That email already has an account. Please sign in instead.'
        : code.includes('invalid-credential') || code.includes('wrong-password') ? 'The email or password is not correct.'
          : code.includes('weak-password') ? 'Use a password with at least 6 characters.'
            : code.includes('invalid-email') ? 'Please enter a valid email address.'
              : caught.message || 'We could not complete that request.';
      setError(friendly);
    } finally { setPending(false); }
  };

  return <main className="auth-shell">
    <section className="auth-visual">
      <div className="auth-grain"/>
      <a className="auth-brand" href="/signup" onClick={(e) => { e.preventDefault(); onNavigate('/signup'); }}><span className="brand-orb">o<span>+</span></span><span>one<span>stop</span><small>MART</small></span></a>
      <div className="auth-visual-copy">
        <span className="mini-label"><i/> MADE FOR THE DAILY RUN</span>
        <h1>One cart.<br/><em>So much</em> less<br/>running around.</h1>
        <p>Real-life essentials, little upgrades and good finds, all gathered in one place.</p>
      </div>
      <div className="auth-card-stack"><div className="auth-product-shot shot-one"><img src="https://images.unsplash.com/photo-1637868796503-9191d8ae78be?auto=format&fit=crop&w=600&q=85" alt="Headphones"/></div><div className="auth-product-shot shot-two"><img src="https://images.unsplash.com/photo-1629198688000-71f23e745b6e?auto=format&fit=crop&w=500&q=85" alt="Beauty products"/></div><span className="auth-star">✦</span></div>
      <div className="auth-social-proof"><div className="tiny-avatars"><i>J</i><i>P</i><i>M</i></div><span>Joining <b>8,000+</b> everyday shoppers</span></div>
      <div className="auth-corner-note">ONE STOP / EVERYDAY</div>
    </section>
    <section className="auth-form-panel">
      <div className="auth-mobile-brand"><span className="brand-orb">o<span>+</span></span>one<span>stop</span></div>
      <div className="auth-form-wrap">
        <span className="mini-label"><i/> {isAdmin ? 'STAFF ACCESS' : isSignUp ? 'NEW HERE? START HERE' : 'WELCOME BACK'}</span>
        <h2>{isAdmin ? 'Admin desk login.' : isSignUp ? 'Create your account.' : 'Pick up where you left off.'}</h2>
        <p>{isAdmin ? 'Sign in with the separate OneStop Mart administrator account.' : isSignUp ? 'First, make a small space for your favourites and orders.' : 'Your saved items and past orders are waiting for you.'}</p>
        {notice && <div className="auth-notice"><Icon name="check" size={16}/>{notice}</div>}
        <form onSubmit={submit} className="auth-form">
          {isSignUp && <label>YOUR NAME<input name="name" value={form.name} onChange={change} minLength="2" maxLength="80" required placeholder="How should we call you?" autoComplete="name"/></label>}
          <label>EMAIL ADDRESS<input name="email" value={form.email} onChange={change} type="email" required placeholder="you@example.com" autoComplete="email"/></label>
          <label>PASSWORD<div className="password-wrap"><input name="password" value={form.password} onChange={change} type={visible ? 'text' : 'password'} required minLength="6" placeholder={isSignUp ? 'At least 6 characters' : 'Your password'} autoComplete={isSignUp ? 'new-password' : 'current-password'}/><button type="button" onClick={() => setVisible(!visible)}>{visible ? 'HIDE' : 'SHOW'}</button></div></label>
          {error && <div className="form-alert">{error}</div>}
          <button className="primary-button auth-submit" disabled={pending}>{pending ? 'Just a moment...' : isSignUp ? 'Create my account' : isAdmin ? 'Open admin desk' : 'Log in to OneStop'}<Icon name="arrow" size={17}/></button>
        </form>
        {!isAdmin && <div className="auth-toggle">{isSignUp ? 'Already have an account?' : 'New to OneStop Mart?'} <button onClick={() => onNavigate(isSignUp ? '/login' : '/signup')}>{isSignUp ? 'Log in' : 'Create one'}</button></div>}
        <div className="auth-divider"><span>OR</span></div>
        {!isAdmin ? <button className="admin-entry" onClick={() => onNavigate('/admin/login')}><span className="admin-lock">✦</span> I’m signing in as a shop admin <Icon name="arrow" size={15}/></button> : <button className="admin-entry" onClick={() => onNavigate('/login')}><Icon name="user" size={16}/> Back to shopper login <Icon name="arrow" size={15}/></button>}
        <small className="auth-legal">By continuing, you agree to our friendly terms and privacy policy.</small>
      </div>
    </section>
  </main>;
}
