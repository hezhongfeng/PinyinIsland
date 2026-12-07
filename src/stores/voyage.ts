import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { itinerary, learningTarget, isReading, levels, type Mode } from '@/data/course'

type QuestionRef = { id: string; index: number }
type Stop = QuestionRef & { variant?: QuestionRef; flipped?: boolean }
type Run = {
  stops: Stop[]
  step: number
  phase: 'demo' | 'quiz' | 'finish'
  exampleSeen?: boolean
  mistakes: number
  helped: boolean
  flipped: boolean
  kind: 'course' | 'replay' | 'review'
}
type Observation = {
  id: string
  index: number
  label: string
  action?: string
  flipped?: boolean
  distractor?: string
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
    ) {
      const data = saved as typeof defaults
      for (const chart of [data.main, data.trial]) {
        for (const run of [chart.run, chart.extra]) {
          if (!run || run.exampleSeen !== undefined) continue
          const stop = run.stops[run.step]
          if (!stop) continue
          const question = levels.find((l) => l.id === stop.id)?.questions[stop.index]
          // The two replacement questions start fresh even after a legacy miss.
          if (run.phase === 'quiz' && question?.reading) {
            run.helped = false
            run.mistakes = 0
          }
          run.exampleSeen = false
        }
      }
      return data
    }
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
    exampleSeen: false,
    mistakes: 0,
    helped: false,
    flipped: stops[0]?.flipped ?? Math.random() < 0.5,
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
  const question = computed(() => {
    const variant = stop.value?.variant
    if (variant) return levels.find((l) => l.id === variant.id)?.questions[variant.index]
    return level.value?.questions[stop.value!.index]
  })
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
    const label = learningTarget(level.value, question.value)
    const record = {
      id: current.id,
      index: current.index,
      flipped: session.flipped,
      distractor: question.value.options[1],
      action: question.value.reading ? '读路牌' : undefined,
      label,
      independent: Boolean((old?.label === label && old.independent) || !session.helped),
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
      session.flipped = session.stops[session.step]?.flipped ?? Math.random() < 0.5
      session.exampleSeen = false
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
      .filter((record) => {
        const lesson = levels.find((l) => l.id === record.id)
        const question = lesson?.questions[record.index]
        return lesson && question && available.includes(lesson.island) &&
          chart.value.completed.includes(record.id) &&
          record.label === learningTarget(lesson, question)
      })
      .sort((a, b) => Number(b.helped) - Number(a.helped) || a.time - b.time)
      .slice(0, 2)
  }
  function review(stops: Stop[]) {
    const planned = stops.map(({ id, index }) => {
      const lesson = levels.find((l) => l.id === id)!
      const original = lesson.questions[index]!
      const record = chart.value.log[id + ':' + index]
      const stop: Stop = { id, index }
      if (record?.flipped !== undefined) stop.flipped = !record.flipped
      const previous = record?.distractor ?? original.options[1]
      // Borrow a complete, voiced pair from the same offline pack.
      for (const candidate of levels) {
        if (candidate.island !== lesson.island || !chart.value.completed.includes(candidate.id)) continue
        const other = candidate.questions.findIndex((q) =>
          q.target === original.target && q.options[0] === original.options[0] &&
          q.options[1] !== previous && q.hull === original.hull &&
          isReading(candidate, q) === isReading(lesson, original),
        )
        if (other >= 0) {
          stop.variant = { id: candidate.id, index: other }
          break
        }
      }
      return stop
    })
    if (planned.length) chart.value.extra = makeRun(planned, 'review')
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
