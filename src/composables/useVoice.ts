import { ref, onUnmounted } from 'vue'
import { clips, clipUrl } from '@/data/voiceClips'

export function useVoice() {
  const playing = ref(false)
  const failed = ref(false)
  const player = new Audio()
  let generation = 0
  let cancel: (() => void) | undefined
  function stop() {
    generation++
    cancel?.()
    player.pause()
    playing.value = false
  }
  async function speak(...lines: string[]) {
    stop()
    const active = generation
    playing.value = true
    failed.value = false
    try {
      for (const text of lines) {
        if (!clips[text]) throw new Error('Missing audio')
        for (const id of clips[text]) {
          const ended = await new Promise<boolean>((resolve, reject) => {
            cancel = () => resolve(false)
            player.onended = () => resolve(true)
            player.onerror = () => reject(new Error('Audio unavailable'))
            player.src = clipUrl(id)
            player.play().catch(reject)
          })
          if (!ended || generation !== active) return false
        }
      }
      return true
    } catch {
      if (active === generation) failed.value = true
      return false
    } finally {
      if (active === generation) {
        playing.value = false
        cancel = undefined
      }
    }
  }
  function visibility() {
    if (document.hidden) stop()
  }
  document.addEventListener('visibilitychange', visibility)
  onUnmounted(() => {
    stop()
    document.removeEventListener('visibilitychange', visibility)
  })
  return { playing, failed, speak, stop }
}
