import { getCurrentInstance, onUnmounted, ref } from 'vue'

export function useLongPress(onLongPress: () => void, duration = 3000) {
  const progress = ref(0)
  const holding = ref(false)
  let timer: number | undefined
  let startedAt = 0
  let fired = false
  let release: number | undefined

  function stop() {
    if (timer !== undefined) {
      window.clearInterval(timer)
      timer = undefined
    }
    holding.value = false
    progress.value = 0
  }

  function begin() {
    if (timer !== undefined) return
    fired = false
    holding.value = true
    startedAt = Date.now()
    progress.value = 0
    timer = window.setInterval(() => {
      const ratio = Math.min(1, (Date.now() - startedAt) / duration)
      progress.value = ratio
      if (ratio < 1) return
      fired = true
      stop()
      onLongPress()
      release = window.setTimeout(() => {
        fired = false
      }, 600)
    }, 40)
  }

  function consumeClick() {
    if (!fired) return false
    fired = false
    if (release !== undefined) window.clearTimeout(release)
    return true
  }

  function cancel() {
    stop()
    if (release !== undefined) window.clearTimeout(release)
  }

  if (getCurrentInstance()) onUnmounted(cancel)

  return { progress, holding, begin, stop: cancel, consumeClick }
}
