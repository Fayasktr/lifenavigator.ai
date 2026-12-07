import type { Metadata } from 'next';
import Link from 'next/link';
import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import './globals.css';
import { Brand, Header } from '@/components/header';
import { WorkspaceProvider } from '@/components/workspace';

export const metadata: Metadata = {
  title: { default: 'LifeNavigator — Find your next direction', template: '%s | LifeNavigator' },
  description: 'Explore careers that fit the way you think, then put your next step on a practical roadmap.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en">
    <body>
      <a className="skip-link" href="#content">Skip to content</a>
      <WorkspaceProvider>
        <Header />
        <main id="content">{children}</main>
        <footer className="footer"><div className="shell footer-inner"><Brand /><Link className="text-action" href="/account">Account &amp; data</Link></div></footer>
      </WorkspaceProvider>
    </body>
  </html>;
}
