import QueueBoard from '@/components/QueueBoard'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dr. Suman Nag — Live OPD Queue | Jeevan Hospital',
  robots: { index: true },
}

export default function SumanNagQueuePage() {
  return <QueueBoard doctorSlug="suman-nag" />
}
