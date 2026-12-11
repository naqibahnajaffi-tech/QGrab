import React, { useState } from 'react';
import { AuthUser, Language } from '../types';

interface AuthCardProps {
  language: Language;
  initialMode?: 'login' | 'signup';
  subtitle?: string;
  onSuccess: (token: string, user: AuthUser) => void;
  onCancel?: () => void;
}

export function AuthCard({
  language,
  initialMode = 'login',
  subtitle,
  onSuccess,
  onCancel,
}: AuthCardProps) {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isBM = language === 'BM';

  const switchMode = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError(
        isBM
          ? 'Sila masukkan alamat e-mel yang sah.'
          : 'Please enter a valid email address.'
      );
      return;
    }

    if (mode === 'signup') {
      if (name.trim().length < 2) {
        setError(
          isBM
            ? 'Nama penuh mesti sekurang-kurangnya 2 aksara.'
            : 'Full name must be at least 2 characters.'
        );
        return;
      }
      if (password.length < 8) {
        setError(
          isBM
            ? 'Kata laluan mesti sekurang-kurangnya 8 aksara.'
            : 'Password must be at least 8 characters.'
        );
        return;
      }
      if (password !== confirmPassword) {
        setError(
          isBM
            ? 'Kata laluan pengesahan tidak sepadan.'
            : 'Passwords do not match.'
        );
        return;
      }
    } else if (!password) {
      setError(
        isBM ? 'Sila masukkan kata laluan anda.' : 'Please enter your password.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const payload =
        mode === 'signup'
          ? {
              name: name.trim(),
              email: trimmedEmail,
              phone: phone.trim(),
              password,
            }
          : {
              email: trimmedEmail,
              password,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        token?: string;
        user?: AuthUser;
        error?: string;
      };

      if (!res.ok || !data.token || !data.user) {
        setError(
          data.error ||
            (isBM
              ? 'Pengesahan gagal. Sila cuba lagi.'
              : 'Authentication failed. Please try again.')
        );
        return;
      }

      onSuccess(data.token, data.user);
    } catch {
      setError(
        isBM
          ? 'Tidak dapat menyambung ke pelayan. Sila cuba sebentar lagi.'
          : 'Unable to reach the server. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-xl bg-light-surface-container-lowest/90 backdrop-blur-xl border border-light-outline-variant p-5 shadow-md flex flex-col gap-4 w-full">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface">
            {mode === 'login'
              ? isBM
                ? 'Log masuk ke SedapRoute'
                : 'Sign in to SedapRoute'
              : isBM
              ? 'Cipta akaun anda'
              : 'Create your account'}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
            {subtitle ||
              (mode === 'login'
                ? isBM
                  ? 'Gunakan e-mel dan kata laluan anda untuk meneruskan pesanan.'
                  : 'Use your email and password to manage orders and delivery addresses.'
                : isBM
                ? 'Daftar dengan e-mel untuk membuat pesanan dan menjejak penghantaran.'
                : 'Sign up with email to place orders and track live deliveries.')}
          </p>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close sign in"
            className="min-w-[44px] min-h-[44px] rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-variant flex items-center justify-center shrink-0 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        )}
      </div>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Authentication mode"
        className="grid grid-cols-2 gap-1 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant/60"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          onClick={() => switchMode('login')}
          className={`min-h-[40px] rounded-full font-label text-label-md transition-colors whitespace-nowrap ${
            mode === 'login'
              ? 'bg-light-primary text-light-on-primary shadow-sm'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          {isBM ? 'Log Masuk' : 'Sign In'}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signup'}
          onClick={() => switchMode('signup')}
          className={`min-h-[40px] rounded-full font-label text-label-md transition-colors whitespace-nowrap ${
            mode === 'signup'
              ? 'bg-light-primary text-light-on-primary shadow-sm'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          {isBM ? 'Daftar Akaun' : 'Sign Up'}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-light-error-container border border-light-error/30 px-3.5 py-2.5 flex items-center gap-2 text-light-on-error-container"
        >
          <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
            error
          </span>
          <span className="font-body text-body-sm">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
        {mode === 'signup' && (
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">
              {isBM ? 'Nama penuh' : 'Full name'}
            </span>
            <input
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Aisyah Rahman"
              className="w-full min-h-[44px] rounded-lg bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>
        )}

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface">
            {isBM ? 'Alamat e-mel' : 'Email address'}
          </span>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full min-h-[44px] rounded-lg bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
          />
        </label>

        {mode === 'signup' && (
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">
              {isBM ? 'Nombor telefon (pilihan)' : 'Phone number (optional)'}
            </span>
            <input
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+60 12-345 6789"
              className="w-full min-h-[44px] rounded-lg bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>
        )}

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface">
            {isBM ? 'Kata laluan' : 'Password'}
          </span>
          <div className="relative flex items-center">
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                mode === 'signup'
                  ? isBM
                    ? 'Minimum 8 aksara'
                    : 'Minimum 8 characters'
                  : isBM
                  ? 'Masukkan kata laluan'
                  : 'Enter your password'
              }
              className="w-full min-h-[44px] rounded-lg bg-light-surface-container-low border border-light-outline-variant pl-3.5 pr-12 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-1 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md text-light-on-surface-variant hover:text-light-primary"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </label>

        {mode === 'signup' && (
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">
              {isBM ? 'Sahkan kata laluan' : 'Confirm password'}
            </span>
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder={isBM ? 'Ulang kata laluan' : 'Re-enter password'}
              className="w-full min-h-[44px] rounded-lg bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-1 w-full min-h-[48px] px-5 py-3 rounded-full bg-light-primary text-light-on-primary shadow-md hover:bg-light-primary-container disabled:opacity-50 transition-colors duration-state-change flex items-center justify-center gap-2 font-label text-label-lg"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {mode === 'login' ? 'login' : 'person_add'}
          </span>
          <span>
            {submitting
              ? isBM
                ? 'Memproses...'
                : 'Please wait...'
              : mode === 'login'
              ? isBM
                ? 'Log Masuk'
                : 'Sign In'
              : isBM
              ? 'Cipta Akaun'
              : 'Create Account'}
          </span>
        </button>
      </form>
    </section>
  );
}
