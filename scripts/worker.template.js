const shell = 'pinyin-shell-SHELL_VERSION'
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(shell).then((cache) => cache.addAll(SHELL_FILES)))
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('pinyin-shell-') && name !== shell)
          await caches.delete(name)
      }
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  event.respondWith(
    (async () => {
      const key = request.mode === 'navigate' ? '/index.html' : url.pathname
      const cached = await caches.match(key)
      if (!cached) return fetch(request)
      const range = request.headers.get('range')
      if (!range || !url.pathname.startsWith('/audio/')) return cached
      const match = /^bytes=(\d+)-(\d*)$/.exec(range)
      if (!match) return cached
      const buffer = await cached.arrayBuffer()
      const start = Number(match[1])
      const end = Math.min(
        match[2] ? Number(match[2]) : buffer.byteLength - 1,
        buffer.byteLength - 1,
      )
      if (end < start) return new Response(null, { status: 416 })
      return new Response(buffer.slice(start, end + 1), {
        status: 206,
        headers: {
          'Content-Type': 'audio/mp4',
          'Accept-Ranges': 'bytes',
          'Content-Length': String(end - start + 1),
          'Content-Range':
            'bytes ' + start + '-' + end + '/' + buffer.byteLength,
        },
      })
    })(),
  )
})
