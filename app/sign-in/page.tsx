import type { Metadata } from 'next';
import { shareMeta } from '../lib/share-meta';
import Logo from '../../components/ui/logo';
import SignInForm from '../../components/auth/sign-in-form';
import ScrollDepthReveal from '../../components/ui/scroll-depth-reveal';

export const metadata: Metadata = {
  title: 'Sign In Prototype — Suraj Dhal Platform Gateway',
  description: 'Prototype sign-in gateway for planned community features and the future Suraj Dhal command center. No production session is created.',
  ...shareMeta(
    'Sign In Prototype — Suraj Dhal Platform Gateway',
    'Prototype sign-in gateway for planned community features on Surajdhal.com.',
    '/sign-in',
    'Sign In',
  ),
  robots: {
    index: false,
    follow: false,
  },
};

export default function SignInPage() {
  return (
    <div className="relative min-h-screen bg-canvas text-text-primary selection:bg-orange-action selection:text-white flex flex-col justify-between p-4 sm:p-8">
      {/* Dynamic Lighting Vector */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 h-[450px] w-[650px] -translate-x-1/2 rounded-full bg-orange-ember blur-[130px] opacity-25" />
        <div className="absolute bottom-10 right-10 h-[300px] w-[300px] rounded-full bg-surface-elevated blur-[100px] opacity-35" />
      </div>

      {/* Main Authentication Container */}
      <ScrollDepthReveal className="relative z-10 mx-auto w-full max-w-md py-8">
        <main className="w-full">
          <SignInForm />
        </main>
      </ScrollDepthReveal>

      {/* Footer Branded Attribution */}
      <ScrollDepthReveal className="relative z-10 mx-auto w-full max-w-md py-4">
        <footer className="text-center">
          <Logo size="sm" showText={true} subtitle="Official Multi-Tier Platform" className="justify-center" />
        </footer>
      </ScrollDepthReveal>
    </div>
  );
}
