import type { Metadata } from 'next';
import { AptitudePractice } from '@/components/aptitude-practice';
import { publicAptitudeQuestions } from '@/lib/aptitude';
import { quickAptitudeTest } from '@/lib/aptitude-report';

export const metadata: Metadata = { title: 'Quick aptitude test' };

export default function QuickAptitudePage() {
  return <AptitudePractice testId={quickAptitudeTest.id} questions={publicAptitudeQuestions(quickAptitudeTest.id)} />;
}
