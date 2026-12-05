'use client'

import { memo, useEffect, useLayoutEffect, useState } from 'react'
import Markdown from 'react-markdown'
import styles from './chat-view.module.css'

type RenderNode = { type: string; value?: string; children?: RenderNode[] }

function revealMarkdown(limit: number) {
  return (tree: RenderNode) => {
    let remaining = limit

    function reveal(node: RenderNode) {
      if (typeof node.value === 'string') {
        const characters = Array.from(node.value)
        node.value = characters.slice(0, remaining).join('')
        remaining = Math.max(0, remaining - characters.length)
      }
      if (node.children) {
        const visible = []
        for (const child of node.children) {
          if (remaining <= 0) break
          reveal(child)
          visible.push(child)
        }
        node.children = visible
      }
    }

    reveal(tree)
  }
}

export default memo(function ChatReply({ content, animate, onProgress }: {
  content: string
  animate: boolean
  onProgress: () => void
}) {
  const [visible, setVisible] = useState(12)
  const length = content.length
  const isTyping = animate && visible < length

  useEffect(() => {
    if (!animate) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches) {
      setVisible(length)
      return
    }

    const start = performance.now()
    const duration = Math.min(2400, length * 18)
    const timer = window.setInterval(() => {
      const fraction = Math.min(1, (performance.now() - start) / duration)
      setVisible(Math.max(12, Math.ceil(length * fraction)))
      if (fraction === 1) window.clearInterval(timer)
    }, 45)

    function stopMotion(event: MediaQueryListEvent) {
      if (!event.matches) return
      window.clearInterval(timer)
      setVisible(length)
    }
    motion.addEventListener('change', stopMotion)
    return () => {
      window.clearInterval(timer)
      motion.removeEventListener('change', stopMotion)
    }
  }, [animate, length])

  useLayoutEffect(() => {
    if (animate) onProgress()
  }, [animate, visible, onProgress])

  return (
    <div className={styles.reply}>
      <div aria-live="off" aria-busy={isTyping}>
        <Markdown
          skipHtml
          disallowedElements={['img']}
          rehypePlugins={isTyping ? [[revealMarkdown, visible]] : []}
        >
          {content}
        </Markdown>
      </div>
      <span className="sr-only" role="status">{isTyping ? '' : animate ? 'Jawaban Raytech Chat tersedia.' : ''}</span>
    </div>
  )
})
