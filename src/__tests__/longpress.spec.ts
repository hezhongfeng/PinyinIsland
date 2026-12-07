import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useLongPress } from '@/composables/useLongPress'

describe('长按家长入口', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(0)
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('2.9 秒不触发，满 3 秒触发', () => {
    const fire = vi.fn()
    const { begin, progress } = useLongPress(fire)
    begin()
    vi.advanceTimersByTime(2900)
    expect(fire).not.toHaveBeenCalled()
    expect(progress.value).toBeLessThan(1)
    vi.advanceTimersByTime(200)
    expect(fire).toHaveBeenCalledTimes(1)
    expect(progress.value).toBe(0)
  })

  it('中途松手取消', () => {
    const fire = vi.fn()
    const { begin, stop } = useLongPress(fire)
    begin()
    vi.advanceTimersByTime(1500)
    stop()
    vi.advanceTimersByTime(3000)
    expect(fire).not.toHaveBeenCalled()
  })

  it('重复按下不会重启计时', () => {
    const fire = vi.fn()
    const { begin } = useLongPress(fire)
    begin()
    vi.advanceTimersByTime(2000)
    begin()
    vi.advanceTimersByTime(1100)
    expect(fire).toHaveBeenCalledTimes(1)
  })

  it('触发后吞掉随后的点击', () => {
    const fire = vi.fn()
    const { begin, consumeClick } = useLongPress(fire)
    begin()
    vi.advanceTimersByTime(3100)
    expect(consumeClick()).toBe(true)
    expect(consumeClick()).toBe(false)
  })

  it('短按不吞点击', () => {
    const { begin, stop, consumeClick } = useLongPress(vi.fn())
    begin()
    stop()
    expect(consumeClick()).toBe(false)
  })
})
