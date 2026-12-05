import type { Metadata } from 'next'
import ChatView from './chat-view'

export const metadata: Metadata = {
  title: 'Raytech Chat',
  description: 'Ruang percakapan AI dari Raytech Labs.',
  robots: { index: false, follow: false },
}

export default function ChatPage() {
  return <ChatView />
}
