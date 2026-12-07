import type { Metadata } from 'next';
import { AssessmentFlow } from '@/components/assessment-flow';
import { WorkspaceGate } from '@/components/workspace-gate';

export const metadata: Metadata = { title: 'Assessment' };

export default function AssessmentPage() { return <WorkspaceGate><AssessmentFlow /></WorkspaceGate>; }
