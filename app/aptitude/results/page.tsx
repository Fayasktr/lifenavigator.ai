import type { Metadata } from 'next';
import { AptitudeResults } from '@/components/aptitude-results';

export const metadata: Metadata = { title: 'Aptitude results', robots: { index: false } };

export default function AptitudeResultsPage() {
  return <AptitudeResults />;
}
