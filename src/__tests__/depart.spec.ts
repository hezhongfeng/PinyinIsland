import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useVoyageStore } from '@/stores/voyage'
import { useDepart } from '@/composables/useDepart'
import { useIslandPacks } from '@/composables/useIslandPacks'

const today = () => {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

function finishLevel(game: ReturnType<typeof useVoyageStore>) {
  if (!game.run) game.begin('1-1')
  game.run!.phase = 'quiz'
  for (let i = 0; i < 3; i++) game.finishQuestion()
}

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true })
  useIslandPacks().ready.value = []
})

describe('出发逻辑', () => {
  it('没有复习题时直接进入当前关', () => {
    const game = useVoyageStore()
    const { depart } = useDepart()
    expect(depart()).toBe('level')
    expect(game.run?.kind).toBe('course')
    expect(game.level?.id).toBe('1-1')
  })

  it('当天首次且存在旧题时先复习', () => {
    const game = useVoyageStore()
    finishLevel(game)
    const { depart } = useDepart()
    expect(depart()).toBe('review')
    expect(game.run?.kind).toBe('review')
    expect(game.chart.reviewDay).toBe(today())
  })

  it('同一天第二次不再插入复习', () => {
    const game = useVoyageStore()
    finishLevel(game)
    const { depart } = useDepart()
    depart()
    expect(game.chart.reviewDay).toBe(today())
    expect(depart()).toBe('level')
    expect(game.run?.kind).toBe('course')
    expect(game.run?.stops[0]?.id).toBe('1-2')
  })

  it('离线且目标岛未下载时拦截', () => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    })
    const game = useVoyageStore()
    const { depart } = useDepart()
    expect(depart()).toBe('blocked')
    expect(game.run).toBeNull()
  })

  it('离线但已下载目标岛时可以出发', () => {
    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      value: false,
    })
    useIslandPacks().ready.value = [1]
    const { depart } = useDepart()
    expect(depart()).toBe('level')
  })

  it('复习结束后接回主线断点', () => {
    const game = useVoyageStore()
    finishLevel(game)
    const { depart, continueMain } = useDepart()
    depart()
    finishLevel(game)
    expect(game.run?.kind).toBe('review')
    expect(game.run?.phase).toBe('finish')
    expect(continueMain()).toBe('level')
    expect(game.chart.extra).toBeNull()
    expect(game.run?.stops[0]?.id).toBe('1-2')
  })
})
