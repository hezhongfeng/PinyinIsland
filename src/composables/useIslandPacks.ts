import { ref } from 'vue'
import { levels, readingInstruction } from '@/data/course'
import { clips, clipUrl } from '@/data/voiceClips'
import { islandArtUrls } from '@/data/art'
const ready = ref<number[]>([])
const downloading = ref<number[]>([])
const errors = ref<number[]>([])
const prefix = 'pinyin-audio-v1-'
function packUrls(island: number) {
  const urls = new Set<string>()
  for (const l of levels.filter((l) => l.island === island)) {
    const lines = [
      '叮',
      l.demo,
      l.finish,
      l.instruction,
      '再选一次。',
      '再看看这块路牌。',
      '我们一起送小船回家吧！',
    ]
    for (const q of l.questions) {
      lines.push(q.target, ...q.feedback)
      if (q.reading) lines.push(readingInstruction)
      if (q.example) lines.push(q.example.line)
    }
    for (const line of lines)
      for (const clip of clips[line]!) urls.add(clipUrl(clip))
  }
  // 场景图与选项图一并入包，断网时插画才完整。
  for (const url of islandArtUrls(island)) urls.add(url)
  return [...urls].sort()
}
export async function refreshPacks() {
  if (!('caches' in window)) return
  const names = await caches.keys()
  const found: number[] = []
  for (let i = 1; i <= 5; i++) {
    if (!names.includes(prefix + i)) continue
    const marker = await (await caches.open(prefix + i)).match('/ready')
    if (marker && (await marker.text()) === packUrls(i).join('|')) found.push(i)
  }
  ready.value = found
}
async function download(island: number) {
  if (downloading.value.includes(island)) return
  downloading.value.push(island)
  errors.value = errors.value.filter((n) => n !== island)
  try {
    const cache = await caches.open(prefix + island)
    const urls = packUrls(island)
    await cache.addAll([...urls])
    await cache.put('/ready', new Response(urls.join('|')))
    await refreshPacks()
  } catch {
    errors.value.push(island)
  } finally {
    downloading.value = downloading.value.filter((n) => n !== island)
  }
}
export function useIslandPacks() {
  return { ready, downloading, errors, download, refreshPacks }
}
