'use client'

import { ArrowRight } from 'lucide-react'
import { BaseLink } from '@/components/base'
import { useAuth } from '@/providers/auth'
import { DeleteContentButton, type DeletableContent } from '@/views/publisher'

export function TopicCardList({
  items,
  hrefPrefix,
  deleteKind,
}: {
  items: Array<{
    id: number
    slug: string
    title: string
    description: string
    href?: string
    meta?: string
  }>
  hrefPrefix?: string
  deleteKind?: DeletableContent
}) {
  const { isPublisher } = useAuth()
  const showDelete = Boolean(deleteKind) && isPublisher

  return (
    <ul className="app-topic-grid">
      {items.map((item, index) => (
        <li key={item.id}>
          <article className="app-topic-item">
            <BaseLink
              href={item.href ?? `${hrefPrefix}/${item.slug}`}
              className="app-topic-card"
            >
              <span className="app-topic-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="app-topic-copy">
                <span className="app-topic-title">{item.title}</span>
                {item.description ? <span className="app-topic-blurb">{item.description}</span> : null}
                {item.meta ? <span className="app-topic-meta">{item.meta}</span> : null}
              </span>
              <ArrowRight className="app-topic-arrow" aria-hidden />
            </BaseLink>
            {showDelete && deleteKind ? (
              <div className="app-topic-manage">
                <DeleteContentButton
                  kind={deleteKind}
                  id={item.id}
                  name={item.title}
                  variant="footer"
                />
              </div>
            ) : null}
          </article>
        </li>
      ))}
    </ul>
  )
}
