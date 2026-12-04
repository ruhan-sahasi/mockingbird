// What a page tells the browser and the reader as it opens: the title on its tab, and where focus
// starts once the app has moved to it. A change of hash alone announces nothing to a screen
// reader, so App moves focus after each page change (but not on the first load).

import { useEffect } from 'react'

const NAME = 'Mockingbird'

/** The tab title for a page: its own name first, since a narrow tab cuts the end off. */
export function pageTitle(page?: string): string {
  return page === undefined ? NAME : `${page}, ${NAME}`
}

/** Show `pageTitle(page)` on the tab while the page is shown. */
export function usePageTitle(page?: string): void {
  useEffect(() => {
    document.title = pageTitle(page)
  }, [page])
}

/**
 * Focus where a reader of the page that just opened should start: the element marked
 * `data-focus-start` if there is one (the limit message, say), else the page's h1. Both carry
 * tabindex="-1", so they take focus without joining the tab order.
 */
export function focusStart(root: Pick<ParentNode, 'querySelector'> = document): void {
  const target =
    root.querySelector<HTMLElement>('[data-focus-start]') ?? root.querySelector<HTMLElement>('h1')
  target?.focus()
}
