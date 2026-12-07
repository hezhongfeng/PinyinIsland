import { computed } from 'vue'
import { useVoyageStore } from '@/stores/voyage'
import { useIslandPacks } from '@/composables/useIslandPacks'

export type DepartResult = 'review' | 'level' | 'blocked'

export function useDepart() {
  const store = useVoyageStore()
  const { ready } = useIslandPacks()
  const dayKey = (date = new Date()) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  const today = () => dayKey()
  const available = () => (navigator.onLine ? [1, 2, 3, 4, 5] : ready.value)
  const pending = computed(
    () => Boolean(store.chart.run && store.chart.run.phase !== 'finish'),
  )

  function canPlay(id: string) {
    return available().includes(Number(id.split('-')[0]))
  }

  function continueMain(): DepartResult {
    const next = store.next ?? store.route[0]
    if (!next || !canPlay(next.id) || !store.begin(next.id)) return 'blocked'
    return 'level'
  }

  function depart(): DepartResult {
    if (!pending.value && store.chart.reviewDay !== today()) {
      const stops = store.reviewStops(available())
      if (stops.length) {
        store.chart.reviewDay = today()
        store.review(stops)
        return 'review'
      }
    }
    return continueMain()
  }

  return { available, canPlay, pending, depart, continueMain }
}
