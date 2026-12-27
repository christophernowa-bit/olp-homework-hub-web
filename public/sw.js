const SHELL_CACHE = 'olp-app-shell-v1'
const SELECTED_CACHE = 'olp-selected-resources-v1'
const SHELL_URLS = ['/', '/index.html', '/manifest.webmanifest', '/olp-icon.svg']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_URLS)))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter((name) => name.startsWith('olp-app-shell-') && name !== SHELL_CACHE).map((name) => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET') return
  event.respondWith((async () => {
    const selected = await caches.open(SELECTED_CACHE)
    const saved = await selected.match(request)
    if (saved) return saved
    if (url.origin !== self.location.origin) return fetch(request)
    if (request.mode === 'navigate') {
      return fetch(request).catch(async () => (await caches.match(request)) || (await caches.match('/index.html')))
    }
    if (url.pathname.startsWith('/assets/')) {
      const cached = await caches.match(request)
      if (cached) return cached
      const response = await fetch(request)
      if (response.ok) await (await caches.open(SHELL_CACHE)).put(request, response.clone())
      return response
    }
    return fetch(request)
  })())
})

self.addEventListener('message', (event) => {
  const port = event.ports && event.ports[0]
  const reply = (data) => port && port.postMessage(data)
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(SELECTED_CACHE)
      const { action, url } = event.data || {}
      if (action === 'SAVE') {
        const target = new URL(url)
        if (!['http:', 'https:'].includes(target.protocol)) throw new Error('Enter a valid HTTP or HTTPS resource link.')
        const response = await fetch(target.href, { credentials: 'include' })
        if (!response.ok) throw new Error('This resource could not be downloaded. Check the link and your access.')
        await cache.put(target.href, response)
        reply({ ok: true, message: 'Resource saved for offline use.' })
      } else if (action === 'LIST') {
        const keys = await cache.keys()
        reply({ ok: true, items: keys.map((request) => request.url) })
      } else if (action === 'DELETE') {
        await cache.delete(url)
        reply({ ok: true, message: 'Offline copy removed.' })
      }
    } catch (error) {
      reply({ ok: false, message: error instanceof Error ? error.message : 'Offline action failed.' })
    }
  })())
})
