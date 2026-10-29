import type { Metadata } from 'next';
import { shareMeta } from '../lib/share-meta';
import Logo from '../../components/ui/logo';
import VaultAuthForm from '../../components/auth/vault-auth-form';
import ScrollDepthReveal from '../../components/ui/scroll-depth-reveal';

export const metadata: Metadata = {
  title: 'Vault Prototype — Suraj Dhal Command Center',
  description: 'Visual prototype for the future private Suraj Dhal command center. This demo has no server-side authentication and is not production-secure.',
  ...shareMeta(
    'Vault Prototype — Suraj Dhal Command Center',
    'Visual prototype for the future private Suraj Dhal command center.',
    '/vault',
    'The Vault',
  ),
  robots: {
    index: false,
    follow: false,
  },
};

export default function VaultPage() {
  return (
    <div className="relative min-h-screen bg-canvas text-text-primary selection:bg-orange-action selection:text-white flex flex-col justify-between p-4 sm:p-8">
      {/* Background Lighting */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-10 left-1/2 h-[450px] w-[700px] -translate-x-1/2 rounded-full bg-orange-ember blur-[150px] opacity-20" />
      </div>

      {/* Vault Authorization Gate */}
      <ScrollDepthReveal className="relative z-10 mx-auto w-full max-w-xl py-12">
        <main className="w-full">
          <VaultAuthForm />
        </main>
      </ScrollDepthReveal>

      {/* Sub-Footer */}
      <ScrollDepthReveal className="relative z-10 mx-auto w-full max-w-4xl py-4">
        <footer className="text-center">
          <Logo size="sm" showText={true} subtitle="Tier 3 Command Center" className="justify-center" />
        </footer>
      </ScrollDepthReveal>
    </div>
  );
}
