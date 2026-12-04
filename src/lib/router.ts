/**
 * Tiny hash router: the home page keeps the essential sections; secondary
 * sections live on their own "pages" (#story, #experience, #events, #catering,
 * #more). Links to anchors keep working everywhere: a target that is not on
 * the current view is opened on the view that contains it.
 */
export const PAGES = ['story', 'experience', 'events', 'catering', 'more'] as const
export type Page = (typeof PAGES)[number]
export type Route = 'home' | Page

export const isPage = (id: string): id is Page => (PAGES as readonly string[]).includes(id)

export function routeFromHash(hash = location.hash): Route {
  const id = hash.replace(/^#/, '')
  return isPage(id) ? id : 'home'
}

/** Ask the app to show `target` ('#menu', '#events', …). */
export function goTo(target: string) {
  window.dispatchEvent(new CustomEvent<string>('mcb:go', { detail: target }))
}
