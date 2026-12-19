'use client'

import { memo } from 'react'
import Markdown, { type Components } from 'react-markdown'
import styles from './chat-view.module.css'

const components: Components = {
  a({ node: _node, ...props }) {
    return <a {...props} target="_blank" rel="noreferrer" />
  },
}

export default memo(function ChatReply({ content, streaming = false }: { content: string; streaming?: boolean }) {
  return (
    <div className={styles.reply}>
      <div aria-live="off" aria-busy={streaming}>
        <Markdown skipHtml disallowedElements={['img']} components={components}>
          {content}
        </Markdown>
      </div>
    </div>
  )
})
