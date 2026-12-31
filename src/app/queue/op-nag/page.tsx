import QueueBoard from '@/components/QueueBoard'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dr. O.P. Nag — Live OPD Queue | Jeevan Hospital',
  robots: { index: true },
}

export default function OpNagQueuePage() {
  return <QueueBoard doctorSlug="op-nag" />
}
