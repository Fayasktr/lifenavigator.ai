import type { Metadata } from 'next';
import { MentorNotes } from '@/components/mentor-notes';

export const metadata: Metadata = { title: 'Mentorship' };

export default function MentorshipPage() { return <MentorNotes />; }
