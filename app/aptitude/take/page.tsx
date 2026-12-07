import type { Metadata } from 'next';
import { AptitudePractice } from '@/components/aptitude-practice';
import { publicAptitudeQuestions } from '@/lib/aptitude';
import { coreAptitudeTest } from '@/lib/aptitude-report';

export const metadata: Metadata = { title: 'Core reasoning test' };

export default function TakeAptitudePage() {
  return <AptitudePractice testId={coreAptitudeTest.id} questions={publicAptitudeQuestions(coreAptitudeTest.id)} />;
}
