import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import '@fontsource/chakra-petch/700.css';
import '@fontsource/jetbrains-mono/400.css';
import './globals.css';
import { Header } from '@/components/header';
import { AcademyLogo } from '@/components/logo';

export const metadata: Metadata = {
  title: { default: 'Beyond Code Academy', template: '%s | Beyond Code Academy' },
  description: 'Learn a tech skill and how to sell it, side by side, week by week.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="btn fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
        <Header />
        <main id="main" className="flex-1 pb-20 has-[[data-auth]]:pb-0">{children}</main>
        <footer className="bg-ink py-10 text-white">
          <div className="wrap flex flex-wrap items-center justify-between gap-6">
            <AcademyLogo dark />
            <p className="font-bold">Learn the skill. Learn how to sell it.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
