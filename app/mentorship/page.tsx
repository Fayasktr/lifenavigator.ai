import type { Metadata } from 'next';
import { MentorNotes } from '@/components/mentor-notes';
import { WorkspaceGate } from '@/components/workspace-gate';

export const metadata: Metadata = { title: 'Mentorship' };

export default function MentorshipPage() { return <WorkspaceGate><MentorNotes /></WorkspaceGate>; }
