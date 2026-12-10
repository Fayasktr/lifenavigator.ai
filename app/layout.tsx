import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import './globals.css';
import { Brand, Header } from '@/components/header';
import { WorkspaceProvider } from '@/components/workspace';
import { Pwa } from '@/components/pwa';

export const metadata: Metadata = {
  title: { default: 'LifeNavigator — Find a career to explore', template: '%s | LifeNavigator' },
  description: 'Explore paths in technology, medicine, law, and the Indian Police Service. Practice reasoning skills and plan your next step.',
};

export const viewport: Viewport = { themeColor: '#245c96' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en">
    <body>
      <Pwa />
      <a className="skip-link" href="#content">Skip to content</a>
      <WorkspaceProvider>
        <Header />
        <main id="content">{children}</main>
        <footer className="footer"><div className="shell footer-inner"><Brand /><Link className="text-action" href="/account">Account &amp; data</Link></div></footer>
      </WorkspaceProvider>
    </body>
  </html>;
}
