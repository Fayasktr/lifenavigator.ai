import type { Metadata } from 'next';
import { AptitudePractice } from '@/components/aptitude-practice';
import { publicAptitudeQuestions } from '@/lib/aptitude';

export const metadata: Metadata = { title: 'Core reasoning test' };

export default function TakeAptitudePage() {
  return <AptitudePractice questions={publicAptitudeQuestions()} />;
}
