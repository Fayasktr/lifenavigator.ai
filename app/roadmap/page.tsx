import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Roadmap } from '@/components/roadmap';
import { WorkspaceGate } from '@/components/workspace-gate';

export const metadata: Metadata = { title: 'Roadmap' };

export default function RoadmapPage() {
  return <WorkspaceGate><Suspense fallback={<p className="shell narrow page-space" role="status">Loading your roadmap…</p>}><Roadmap /></Suspense></WorkspaceGate>;
}
