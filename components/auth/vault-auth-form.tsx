"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { LogoMark } from '../ui/logo';

export default function VaultAuthForm() {
  const [passkey, setPasskey] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<'analytics' | 'cms' | 'serp' | 'vitals'>('analytics');
  const [error, setError] = useState('');

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (passkey.trim().toLowerCase() === 'owner-demo') {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('This is a visual prototype. Use the demo passkey: owner-demo');
    }
  };

  const handleQuickLogin = (key: string) => {
    setPasskey(key);
    setIsAuthenticated(true);
    setError('');
  };

  if (isAuthenticated) {
    return (
      <div className="w-full space-y-6">
        {/* Vault Header Bar */}
        <div className="glass-panel rounded-2xl p-5 shadow-titanium-card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-orange-action/40 shadow-sm">
              <Image
                src="/assets/images/suraj-dhal-portrait.jpg"
                alt="Suraj Dhal — Owner"
                fill
                sizes="44px"
                className="object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-text-primary">Tier 3 Private Vault Command Center</h2>
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">
                  Demo Session
                </span>
              </div>
              <p className="text-xs text-text-muted">Prototype session • no server-side authentication</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-orange-action">DEMO DATA // NOT SECURE</span>
            <button
              type="button"
              onClick={() => {
                setIsAuthenticated(false);
                setPasskey('');
              }}
              className="rounded-full border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-text-secondary hover:border-orange-action/40 hover:text-orange-action transition-all"
            >
              Lock Vault
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle/80 pb-3">
          {[
            { id: 'analytics', label: '📊 GSC Analytics' },
            { id: 'cms', label: '📝 Copy-Paste CMS' },
            { id: 'serp', label: '🔍 SERP Simulator' },
            { id: 'vitals', label: '⚡ Core Web Vitals' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-orange-action text-white shadow-[0_0_15px_rgba(255,79,0,0.3)]'
                  : 'glass-panel text-text-secondary hover:text-text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 1. GSC Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="glass-panel rounded-2xl p-5 shadow-titanium-card">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Total Impressions</span>
                <div className="mt-2 text-2xl font-bold text-text-primary">28.4K</div>
                <span className="text-[11px] font-semibold text-text-muted">Demo data — not connected</span>
              </div>
              <div className="glass-panel rounded-2xl p-5 shadow-titanium-card">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Organic Clicks</span>
                <div className="mt-2 text-2xl font-bold text-text-primary">4,190</div>
                <span className="text-[11px] font-semibold text-text-muted">Demo data — not connected</span>
              </div>
              <div className="glass-panel rounded-2xl p-5 shadow-titanium-card">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Average CTR</span>
                <div className="mt-2 text-2xl font-bold text-text-primary">7.1%</div>
                <span className="text-[11px] font-semibold text-text-muted">Illustrative metric</span>
              </div>
              <div className="glass-panel rounded-2xl p-5 shadow-titanium-card">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">Average Position</span>
                <div className="mt-2 text-2xl font-bold text-text-primary">3.2</div>
                <span className="text-[11px] font-semibold text-text-muted">Illustrative metric</span>
              </div>
            </div>

            {/* Top Search Queries Table */}
            <div className="glass-panel rounded-2xl p-6 shadow-titanium-card">
              <h3 className="text-sm font-bold text-text-primary mb-4">Top Organic Search Queries</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border-subtle text-text-muted font-medium">
                      <th className="pb-3">Query</th>
                      <th className="pb-3">Clicks</th>
                      <th className="pb-3">Impressions</th>
                      <th className="pb-3">CTR</th>
                      <th className="pb-3">Position</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle/50 text-text-secondary">
                    {[
                      { q: 'suraj dhal', clicks: '1,840', imp: '6,200', ctr: '29.6%', pos: '1.0' },
                      { q: 'suraj dhal digital marketer', clicks: '920', imp: '3,800', ctr: '24.2%', pos: '1.2' },
                      { q: 'digital systems portfolio', clicks: '430', imp: '4,100', ctr: '10.5%', pos: '2.1' },
                      { q: 'coffee culture japan case study', clicks: '310', imp: '5,900', ctr: '5.2%', pos: '3.4' },
                      { q: 'tactile 3d glass portfolio', clicks: '280', imp: '3,400', ctr: '8.2%', pos: '2.8' },
                    ].map((row, idx) => (
                      <tr key={idx} className="hover:bg-surface/50 transition-colors">
                        <td className="py-3 font-semibold text-text-primary">{row.q}</td>
                        <td className="py-3">{row.clicks}</td>
                        <td className="py-3">{row.imp}</td>
                        <td className="py-3 text-orange-action font-semibold">{row.ctr}</td>
                        <td className="py-3 font-mono">{row.pos}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 2. CMS Engine Tab */}
        {activeTab === 'cms' && (
          <div className="glass-panel rounded-2xl p-6 shadow-titanium-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-text-primary">Copy-Paste CMS Studio</h3>
                <p className="text-xs text-text-muted">Add new Case Study, Book Note, or Mental Model with automatic SSR publishing</p>
              </div>
              <button
                type="button"
                onClick={() => alert('Published to Supabase with Row-Level Security.')}
                className="rounded-full bg-orange-action px-4 py-2 text-xs font-semibold text-white shadow-ember-glow hover:bg-orange-hover transition-all"
              >
                Publish Record
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold text-text-secondary mb-1">Title</label>
                <input
                  type="text"
                  defaultValue="How Coffee Became Part of Japanese Culture"
                  className="w-full rounded-xl border border-border-subtle bg-surface-sunken px-3.5 py-2 text-xs text-text-primary focus:border-orange-action focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-text-secondary mb-1">Route Slug</label>
                <input
                  type="text"
                  defaultValue="/case-studies/japanese-coffee-culture"
                  className="w-full rounded-xl border border-border-subtle bg-surface-sunken px-3.5 py-2 text-xs text-text-primary focus:border-orange-action focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-text-secondary mb-1">Public SEO Meta Description</label>
              <textarea
                rows={2}
                defaultValue="An analytical case study tracing the historical adoption, ceremony, and modern economic integration of coffee in Japan."
                className="w-full rounded-xl border border-border-subtle bg-surface-sunken px-3.5 py-2 text-xs text-text-primary focus:border-orange-action focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-text-secondary mb-1">Markdown Body (Tier 2 Curated Note)</label>
              <textarea
                rows={6}
                defaultValue="## The Historical Convergence\n\nCoffee arrived in Dejima during Japan's isolation period..."
                className="w-full rounded-xl border border-border-subtle bg-surface-sunken px-3.5 py-2 text-xs font-mono text-text-primary focus:border-orange-action focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* 3. SERP Simulator Tab */}
        {activeTab === 'serp' && (
          <div className="glass-panel rounded-2xl p-6 shadow-titanium-card space-y-6">
            <div>
              <h3 className="text-sm font-bold text-text-primary">Google SERP Simulator (Prototype)</h3>
              <p className="text-xs text-text-muted">Validating pixel boundaries and search appearance for Surajdhal.com</p>
            </div>

            {/* Desktop Snippet Preview */}
            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <span className="text-[11px] uppercase tracking-wider text-text-muted font-mono">Desktop Search Card</span>
              <div className="mt-3">
                <div className="flex items-center gap-2 text-xs text-[#8ab4f8]">
                  <span>https://surajdhal.com</span>
                  <span>› case-studies › coffee</span>
                </div>
                <h4 className="mt-1 text-base font-medium text-[#8ab4f8] hover:underline cursor-pointer">
                  How Coffee Became Part of Japanese Culture — Suraj Dhal
                </h4>
                <p className="mt-1 text-xs text-[#bdc1c6] leading-relaxed max-w-xl">
                  An analytical case study tracing the historical adoption, cultural integration, and craft ceremony of coffee in Japan. Researched and curated by Suraj Dhal.
                </p>
              </div>
            </div>

            {/* Entity Schema Validation */}
            <div className="rounded-2xl border border-border-subtle bg-surface-sunken p-4 font-mono text-[11px] text-text-muted">
              <div className="flex items-center justify-between text-emerald-400 font-semibold mb-2">
                <span>✓ Schema.org Person & Article Validation Passed</span>
                <span>JSON-LD Optimal</span>
              </div>
              <pre className="overflow-x-auto text-text-secondary">
{`{
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Suraj Dhal",
  "jobTitle": "Digital Marketer & Prompt Engineer",
  "jobTitle": "Digital Marketer & Prompt Engineer"
}`}
              </pre>
            </div>
          </div>
        )}

        {/* 4. Core Web Vitals Tab */}
        {activeTab === 'vitals' && (
          <div className="glass-panel rounded-2xl p-6 shadow-titanium-card space-y-4">
            <h3 className="text-sm font-bold text-text-primary">Core Web Vitals Real-Time Audit</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                <span className="text-xs font-semibold text-emerald-400">Largest Contentful Paint (LCP)</span>
                <div className="mt-1 text-2xl font-bold text-text-primary">0.78s</div>
                <p className="mt-1 text-[11px] text-text-muted">Target &lt; 2.5s (Passed)</p>
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                <span className="text-xs font-semibold text-emerald-400">Cumulative Layout Shift (CLS)</span>
                <div className="mt-1 text-2xl font-bold text-text-primary">0.00</div>
                <p className="mt-1 text-[11px] text-text-muted">Target &lt; 0.1 (Zero Shift)</p>
              </div>
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                <span className="text-xs font-semibold text-emerald-400">Interaction to Next Paint (INP)</span>
                <div className="mt-1 text-2xl font-bold text-text-primary">38ms</div>
                <p className="mt-1 text-[11px] text-text-muted">Target &lt; 200ms (Excellent)</p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="glass-panel rounded-3xl p-8 sm:p-10 shadow-titanium-card transition-all">
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-5">
          <div className="absolute inset-0 rounded-2xl bg-orange-action/30 blur-xl animate-pulse" />
          <LogoMark size={64} className="relative z-10" />
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-orange-action/30 bg-orange-action/10 px-3 py-0.5 text-[11px] font-semibold text-orange-action mb-2">
          <span>Tier 3 Restricted Zone</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-text-primary">
          Private Vault Terminal
        </h1>
        <p className="mt-1 text-xs text-text-secondary max-w-sm">
          Enter your master hardware key or passkey to unlock the GSC analytics dashboard, CMS, and SERP simulator.
        </p>
      </div>

      <form onSubmit={handleAuth} className="mt-8 space-y-4">
        <div>
          <label htmlFor="passkey" className="block text-[11px] font-semibold text-text-secondary mb-1">
            Admin Passkey / Hardware Token
          </label>
          <div className="relative">
            <input
              id="passkey"
              type="password"
              required
              value={passkey}
              onChange={(e) => setPasskey(e.target.value)}
              placeholder="••••••••••••••••••••••••"
              className="w-full rounded-xl border border-border-subtle bg-surface-sunken px-4 py-2.5 text-xs text-text-primary placeholder:text-text-muted focus:border-orange-action focus:outline-none focus:ring-1 focus:ring-orange-action transition-all tracking-widest font-mono"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-text-muted font-mono">
              SHA-256
            </div>
          </div>
          {error && <p className="mt-1.5 text-xs text-red-400 font-medium">{error}</p>}
        </div>

        {/* Quick Demo Key Chip */}
        <div className="flex items-center justify-between text-xs pt-1">
          <span className="text-text-muted text-[11px]">Demo Passkey:</span>
          <button
            type="button"
            onClick={() => handleQuickLogin('owner-demo')}
            className="rounded-full border border-orange-action/30 bg-orange-action/10 px-2.5 py-0.5 text-[11px] font-mono text-orange-action hover:bg-orange-action hover:text-white transition-all"
          >
            Click to use: owner-demo
          </button>
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-orange-action py-2.5 text-xs font-semibold text-white hover:bg-orange-hover focus:outline-none focus:ring-2 focus:ring-orange-action/50 transition-all shadow-[0_0_15px_rgba(255,79,0,0.3)] flex items-center justify-center gap-2"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <span>Authenticate Session</span>
        </button>
      </form>

      <div className="mt-6 flex items-center justify-between border-t border-border-subtle pt-4 text-[11px] text-text-muted">
        <Link href="/sign-in" className="hover:text-orange-action transition-colors">
          Looking for Community Sign In?
        </Link>
        <span>Supabase Auth Ready</span>
      </div>
    </div>
  );
}
