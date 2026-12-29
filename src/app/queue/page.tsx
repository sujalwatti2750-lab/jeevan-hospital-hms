import QueueBoard from '@/components/QueueBoard'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Live TV Queue — Jeevan Hospital, Kondagaon',
  robots: { index: true },
}

export default function QueuePage() {
  return <QueueBoard />
}
