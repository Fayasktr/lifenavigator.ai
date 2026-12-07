import type { Metadata } from 'next';
import { AptitudePractice } from '@/components/aptitude-practice';
import { WorkspaceGate } from '@/components/workspace-gate';

export const metadata: Metadata = {
  title: 'Aptitude practice',
  description: 'Try nine short questions on numbers, logic, and evidence. Get a score breakdown and practice suggestions.',
};

export default function AptitudePage() {
  return <WorkspaceGate title="Aptitude practice" description="Work through nine short scenarios in numbers, logic, and evidence. Sign in with Google to start.">
    <AptitudePractice />
  </WorkspaceGate>;
}
