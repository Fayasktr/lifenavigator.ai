import type { Metadata } from 'next';
import Link from 'next/link';
import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import './globals.css';
import { Brand, Header } from '@/components/header';
import { WorkspaceProvider } from '@/components/workspace';

export const metadata: Metadata = {
  title: { default: 'LifeNavigator — Find a tech career to try', template: '%s | LifeNavigator' },
  description: 'Explore four tech career paths, practice reasoning skills, and build a roadmap toward a portfolio project.',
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
