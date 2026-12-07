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
/**
 * 未命中缓存时取网络，并把完整的同源 200 响应写进外壳缓存，
 * 这样靠岸图、海龟其余四态、拼音字体和 512 图标浏览过一次即可断网复用。
 * 音轨与带 Range 的请求不写缓存：音轨由岛屿离线包负责，分段响应不能整体存。
 */
async function fromNetwork(request, key) {
  const response = await fetch(request)
  const cacheable =
    response.ok &&
    response.status === 200 &&
    !request.headers.has('range') &&
    !key.startsWith('/audio/') &&
    key !== '/sw.js'
  if (cacheable) {
    try {
      const cache = await caches.open(shell)
      await cache.put(key, response.clone())
    } catch {
      // 配额不足或写入失败不影响本次响应。
    }
  }
  return response
}
self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  event.respondWith(
    (async () => {
      const key = request.mode === 'navigate' ? '/index.html' : url.pathname
      const cached = await caches.match(key)
      if (!cached) return fromNetwork(request, key)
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
