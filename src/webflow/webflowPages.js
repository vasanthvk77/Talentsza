import { transformWebflowHtml } from './transformWebflowHtml'

// Webflow exports are copied into `Talentsza/public/webflow-pages/`.
const WEBFLOW_PAGES_BASE = '/webflow-pages'

function normalizePathname(p) {
  if (!p) return '/'
  if (p.length > 1 && p.endsWith('/')) return p.slice(0, -1)
  return p
}

export function getWebflowHtmlUrl(pathname, params = {}) {
  // Without a pathname only the dynamic lookup below applies; it must not
  // fall back to '/', or every service/team page would open the home page.
  const normalized = pathname ? normalizePathname(pathname) : null

  // Static pages
  switch (normalized) {
    case '/':
      return `${WEBFLOW_PAGES_BASE}/index.html`
    case '/about-us':
      return `${WEBFLOW_PAGES_BASE}/about-us.html`
    case '/services':
      return `${WEBFLOW_PAGES_BASE}/services.html`
    case '/projects':
      return `${WEBFLOW_PAGES_BASE}/projects.html`
    case '/blog':
      return `${WEBFLOW_PAGES_BASE}/blog.html`
    case '/contact':
      return `${WEBFLOW_PAGES_BASE}/contact.html`
    case '/courses':
      return `${WEBFLOW_PAGES_BASE}/courses.html`
    case '/career':
      return `${WEBFLOW_PAGES_BASE}/career.html`
    case '/faq-page':
      return `${WEBFLOW_PAGES_BASE}/faq-page.html`

    case '/utility-pages/style-guide':
      return `${WEBFLOW_PAGES_BASE}/utility-pages/style-guide.html`
    case '/utility-pages/licenses':
      return `${WEBFLOW_PAGES_BASE}/utility-pages/licenses.html`
    case '/utility-pages/changelog':
      return `${WEBFLOW_PAGES_BASE}/utility-pages/changelog.html`

    case '/404':
      return `${WEBFLOW_PAGES_BASE}/404.html`
    case '/post/the-future-of-jobs-skills-2026':
      return `${WEBFLOW_PAGES_BASE}/post/the-future-of-jobs-skills-2026.html`
    case '/post/top-study-abroad-trends-career-opportunities-2026':
      return `${WEBFLOW_PAGES_BASE}/post/top-study-abroad-trends-career-opportunities-2026.html`
    case '/post/Industry-Ready-skills-2026':
      return `${WEBFLOW_PAGES_BASE}/post/Industry-Ready-skills-2026.html`
    case '/post/choosing-right-career-path-2026':
      return `${WEBFLOW_PAGES_BASE}/post/choosing-right-career-path-2026.html`
    case '/post/practical-training-internships-2026':
      return `${WEBFLOW_PAGES_BASE}/post/practical-training-internships-2026.html`
    case '/post/role-soft-skills-career-2026':
      return `${WEBFLOW_PAGES_BASE}/post/role-soft-skills-career-2026.html`
  }

  // Dynamic pages
  const { kind, slug } = params
  if (!kind || !slug) return null

  if (kind === 'team') return `${WEBFLOW_PAGES_BASE}/team/${slug}.html`
  if (kind === 'service') return `${WEBFLOW_PAGES_BASE}/service/${slug}.html`
  if (kind === 'project') return `${WEBFLOW_PAGES_BASE}/project/${slug}.html`
  if (kind === 'post') return `${WEBFLOW_PAGES_BASE}/post/${slug}.html`

  return null
}

async function fetchWebflowHtml(url) {
  const absoluteUrl = new URL(url, window.location.origin).href
  const res = await fetch(absoluteUrl, { cache: 'no-cache' })
  if (!res.ok) {
    throw new Error(`Failed to load Webflow HTML: ${url} (${res.status})`)
  }
  const rawHtml = await res.text()
  
  // Safety check: If we received the React SPA index instead of a Webflow page, treat it as a failure
  if (rawHtml.includes('id="root"') || rawHtml.includes('src="/src/main.jsx"')) {
    throw new Error(`Fetched SPA index instead of Webflow HTML for: ${url}`)
  }
  
  return transformWebflowHtml(rawHtml)
}

// Each page is downloaded once per visit, then served from memory.
const htmlCache = new Map()

export function loadWebflowHtml(url) {
  if (!htmlCache.has(url)) {
    const request = fetchWebflowHtml(url)
    htmlCache.set(url, request)
    // Don't remember failures, so the page can be retried.
    request.catch(() => htmlCache.delete(url))
  }
  return htmlCache.get(url)
}

/** Download a page in the background so that opening it later is instant. */
export function prefetchWebflowPage(href) {
  const [, kind, slug] = href.match(/^\/(team|service|project|post)\/([^/?#]+)/) || []
  const url = getWebflowHtmlUrl(href, { kind, slug })
  if (url) loadWebflowHtml(url).catch(() => {})
}

const MENU_PAGES = ['/', '/about-us', '/courses', '/services', '/blog', '/contact']

export function prefetchMenuPages() {
  MENU_PAGES.forEach(prefetchWebflowPage)
}

