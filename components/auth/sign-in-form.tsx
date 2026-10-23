"use client";

import React, { useState } from 'react';
import { LogoMark } from '../ui/logo';

export default function SignInForm() {
  const [accessMode, setAccessMode] = useState<'community' | 'vault'>('community');
  const [email, setEmail] = useState('');
  const [passkey, setPasskey] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleMagicLink = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="glass-panel rounded-3xl p-8 sm:p-10 shadow-titanium-card transition-all">
      {/* Centered Brand Logo Element */}
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-4">
          <div className="absolute inset-0 rounded-2xl bg-orange-action/30 blur-xl animate-pulse" />
          <LogoMark size={56} className="relative z-10" />
        </div>

        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
          Suraj Dhal Platform
        </h1>
        <p className="mt-1 text-xs text-text-secondary">
          Prototype gateway for planned community features and the future vault.
        </p>
      </div>

      {/* Access Mode Selector */}
      <div className="mt-8 grid grid-cols-2 gap-1 rounded-xl bg-surface-sunken p-1 border border-border-subtle text-xs font-semibold">
        <button
          type="button"
          onClick={() => { setAccessMode('community'); setSubmitted(false); }}
          className={`rounded-lg py-2 transition-all flex items-center justify-center gap-1.5 ${
            accessMode === 'community'
              ? 'bg-surface text-text-primary shadow-sm'
              : 'text-text-muted hover:text-text-primary'
          }`}
        >
          <span>Community</span>
          <span className="text-[10px] text-orange-action font-bold">Tier 2</span>
        </button>
        <button
          type="button"
          onClick={() => { setAccessMode('vault'); setSubmitted(false); }}
          className={`rounded-lg py-2 transition-all flex items-center justify-center gap-1.5 ${
            accessMode === 'vault'
              ? 'bg-surface text-text-primary shadow-sm'
              : 'text-text-muted hover:text-text-primary'
          }`}
        >
          <span>Private Vault</span>
          <span className="text-[10px] text-text-muted font-normal">Tier 3</span>
        </button>
      </div>

      {accessMode === 'community' ? (
        <>
          {/* Tier 2 Social & Magic Link Providers */}
          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={() => alert('Google OAuth is not connected in this prototype.')}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-border-subtle bg-surface px-4 py-2.5 text-xs font-medium text-text-primary hover:border-orange-action/40 hover:bg-surface-elevated transition-all shadow-sm"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <button
              type="button"
              onClick={() => alert('GitHub OAuth is not connected in this prototype.')}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-border-subtle bg-surface px-4 py-2.5 text-xs font-medium text-text-primary hover:border-orange-action/40 hover:bg-surface-elevated transition-all shadow-sm"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
              <span>Continue with GitHub</span>
            </button>
          </div>

          <div className="relative my-6 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border-subtle" />
            </div>
            <span className="relative bg-surface px-3 text-[10px] uppercase tracking-wider text-text-muted">
              Or Instant Magic Link
            </span>
          </div>

          {submitted ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
              <span className="text-xs font-semibold text-orange-action">Local prototype response</span>
              <p className="mt-1 text-[11px] text-text-secondary">
                No email was sent and no session was created for <span className="text-text-primary font-mono">{email}</span>.
              </p>
            </div>
          ) : (
            <form onSubmit={handleMagicLink} className="space-y-3">
              <div>
                <label htmlFor="email" className="block text-[11px] font-semibold text-text-secondary mb-1">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-border-subtle bg-surface-sunken px-3.5 py-2.5 text-xs text-text-primary placeholder:text-text-muted focus:border-orange-action focus:outline-none focus:ring-1 focus:ring-orange-action transition-all"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-orange-action py-2.5 text-xs font-semibold text-white hover:bg-orange-hover focus:outline-none focus:ring-2 focus:ring-orange-action/50 transition-all shadow-[0_0_15px_rgba(255,79,0,0.3)]"
              >
                Send Authentication Link
              </button>
            </form>
          )}
        </>
      ) : (
        /* Tier 3 Vault Form */
        <form
          onSubmit={(e) => {
            e.preventDefault();
            alert('Vault authentication is not connected in this prototype.');
          }}
          className="mt-6 space-y-4"
        >
          <div>
            <label htmlFor="passkey-input" className="block text-[11px] font-semibold text-text-secondary mb-1">
              Admin Passkey / Hardware Key
            </label>
            <input
              id="passkey-input"
              type="password"
              required
              value={passkey}
              onChange={(e) => setPasskey(e.target.value)}
              placeholder="••••••••••••••••"
              className="w-full rounded-xl border border-border-subtle bg-surface-sunken px-3.5 py-2.5 text-xs text-text-primary font-mono placeholder:text-text-muted focus:border-orange-action focus:outline-none focus:ring-1 focus:ring-orange-action transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-orange-action py-2.5 text-xs font-semibold text-white hover:bg-orange-hover focus:outline-none focus:ring-2 focus:ring-orange-action/50 transition-all shadow-[0_0_15px_rgba(255,79,0,0.3)]"
          >
            Authorize Vault Access
          </button>
        </form>
      )}

      {/* Privacy Notice */}
      <div className="mt-6 border-t border-border-subtle pt-4 text-center">
        <p className="text-[11px] text-text-muted leading-relaxed">
          This prototype does not connect to Supabase Auth, OAuth, email delivery, or
          Row-Level Security. Do not enter private information.
        </p>
      </div>
    </div>
  );
}
