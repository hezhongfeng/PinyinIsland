import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { itinerary, learningTarget, levels, type Mode } from '@/data/course'

type Stop = { id: string; index: number }
type Run = {
  stops: Stop[]
  step: number
  phase: 'demo' | 'quiz' | 'finish'
  mistakes: number
  helped: boolean
  flipped: boolean
  kind: 'course' | 'replay' | 'review'
}
type Observation = {
  id: string
  index: number
  label: string
  independent: boolean
  helped: boolean
  time: number
}
type Chart = {
  completed: string[]
  run: Run | null
  extra: Run | null
  log: Record<string, Observation>
  reviewDay: string
  heard?: string[]
}
const fresh = (): Chart => ({
  completed: [],
  run: null,
  extra: null,
  log: {},
  reviewDay: '',
})
const storageKey = 'pinyin-island:1'
function restore() {
  const defaults = {
    mode: 'main' as Mode,
    main: fresh(),
    trial: fresh(),
    sound: true,
  }
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
    if (
      saved?.main?.log &&
      saved?.trial?.log &&
      ['main', 'trial'].includes(saved.mode)
    )
      return saved as typeof defaults
  } catch {
    /* A fresh chart also works when local storage is unavailable. */
  }
  return defaults
}
function makeRun(stops: Stop[], kind: Run['kind']): Run {
  return {
    stops,
    kind,
    step: 0,
    phase: kind === 'review' ? 'quiz' : 'demo',
    mistakes: 0,
    helped: false,
    flipped: Math.random() < 0.5,
  }
}
export const useVoyageStore = defineStore('voyage', () => {
  const data = ref(restore())
  watch(
    data,
    (value) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(value))
      } catch {
        /* Play in memory. */
      }
    },
    { deep: true, flush: 'sync' },
  )
  const chart = computed(() => data.value[data.value.mode])
  const route = computed(() => itinerary(data.value.mode))
  const next = computed(() =>
    route.value.find((l) => !chart.value.completed.includes(l.id)),
  )
  const run = computed(() => chart.value.extra ?? chart.value.run)
  const stop = computed(() => run.value?.stops[run.value.step])
  const level = computed(() => levels.find((l) => l.id === stop.value?.id))
  const question = computed(() => level.value?.questions[stop.value!.index])
  function save(value: Chart) {
    data.value[data.value.mode] = value
  }
  function begin(id: string) {
    if (!route.value.some((l) => l.id === id)) return false
    if (
      chart.value.run?.stops[0]?.id === id &&
      chart.value.run.phase !== 'finish'
    ) {
      chart.value.extra = null
      return true
    }
    const replay = chart.value.completed.includes(id)
    if (!replay && next.value?.id !== id) return false
    const session = makeRun(
      [0, 1, 2].map((index) => ({ id, index })),
      replay ? 'replay' : 'course',
    )
    save({
      ...chart.value,
      run: replay ? chart.value.run : session,
      extra: replay ? session : null,
    })
    return true
  }
  function markHelp(wrong: boolean) {
    if (!run.value) return
    run.value.helped = true
    if (wrong) run.value.mistakes++
  }
  function finishQuestion() {
    if (run.value?.phase !== 'quiz' || !level.value || !question.value) return
    const session = { ...run.value }
    const current = stop.value!
    const key = current.id + ':' + current.index
    const old = chart.value.log[key]
    const record = {
      ...current,
      label: learningTarget(level.value, question.value),
      independent: Boolean(old?.independent || !session.helped),
      helped: session.helped,
      time: Date.now(),
    }
    const completed = [...chart.value.completed]
    if (session.step + 1 === session.stops.length) {
      session.phase = 'finish'
      if (session.kind === 'course' && !completed.includes(current.id))
        completed.push(current.id)
    } else {
      session.step++
      session.flipped = Math.random() < 0.5
      session.helped = false
      session.mistakes = 0
    }
    save({
      ...chart.value,
      completed,
      log: { ...chart.value.log, [key]: record },
      [chart.value.extra ? 'extra' : 'run']: session,
    })
  }
  function heard(label: string) {
    if (!chart.value.heard?.includes(label))
      chart.value.heard = [...(chart.value.heard ?? []), label]
  }
  function reviewStops(available: number[]): Stop[] {
    return Object.values(chart.value.log)
      .filter(
        (r) =>
          available.includes(Number(r.id.split('-')[0])) &&
          chart.value.completed.includes(r.id),
      )
      .sort((a, b) => Number(b.helped) - Number(a.helped) || a.time - b.time)
      .slice(0, 2)
  }
  function review(stops: Stop[]) {
    if (stops.length) chart.value.extra = makeRun(stops, 'review')
  }
  return {
    data,
    chart,
    route,
    next,
    run,
    stop,
    level,
    question,
    begin,
    markHelp,
    finishQuestion,
    heard,
    reviewStops,
    review,
  }
})
