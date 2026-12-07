import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { flushPromises, mount } from '@vue/test-utils'
import { ref } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import LessonView from '@/views/LessonView.vue'
import { flightDemo, levels, readingInstruction } from '@/data/course'
import { useVoyageStore } from '@/stores/voyage'

const speak = vi.hoisted(() => vi.fn(async (..._lines: string[]) => true))
vi.mock('@/composables/useVoice', () => ({
  useVoice: () => ({ playing: ref(false), failed: ref(false), speak }),
}))

async function enter(id: string) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const store = useVoyageStore()
  store.chart.completed = levels.slice(0, levels.findIndex((l) => l.id === id)).map((l) => l.id)
  store.begin(id)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: LessonView }],
  })
  await router.push('/')
  const page = mount(LessonView, { global: { plugins: [pinia, router] } })
  await flushPromises()
  async function click(label: string) {
    await page.get('button[aria-label="' + label + '"]').trigger('click')
    await flushPromises()
  }
  return { store, page, click }
}

beforeEach(() => {
  localStorage.clear()
  speak.mockClear()
})

describe('关卡页面流程', () => {
  it('用两张路线牌演示，再独立选路', async () => {
    const { page, click } = await enter('2-1')
    expect(page.findAll('.answer .route-shape')).toHaveLength(2)
    expect(speak.mock.calls).toEqual(flightDemo.map((line) => [line]))
    await click('开始练习')
    await click('平')
    expect(page.findAll('.answer .route-shape')).toHaveLength(2)
    expect(speak).toHaveBeenLastCalledWith('á')
    page.unmount()
  })

  it.each([
    ['3-16', 'y', 'w', 'mǎ', '马', '鹿'],
    ['4-12', 'pái', 'lín', 'bāo', '包', '杯'],
  ])('%s 从听音进入读图并靠岸', async (id, first, second, target, correct, wrong) => {
    const { page, store, click } = await enter(id)
    await click('开始练习')
    await click(first)
    speak.mockClear()
    await click(second)
    expect(page.get('.sign').text()).toBe(target)
    expect(page.findAll('.answer img')).toHaveLength(2)
    if (id === '3-16') expect(speak).toHaveBeenCalledWith('lù，鹿。')
    expect(speak.mock.calls.flat()).not.toContain(target)
    expect(speak).toHaveBeenLastCalledWith(readingInstruction)
    const side = store.run!.flipped
    if (id === '3-16') {
      await click(wrong)
      expect(speak).toHaveBeenLastCalledWith('再看看这块路牌。')
      await click('听路牌')
      expect(speak).toHaveBeenLastCalledWith('mǎ，马。', '再选一次。')
      expect(store.run!.flipped).toBe(side)
    }
    await click(correct)
    expect(store.chart.log[id + ':2']).toMatchObject({
      label: target, action: '读路牌', independent: id === '4-12',
    })
    expect(store.run!.phase).toBe('finish')
    await click('下一站')
    expect(store.run!.phase).toBe('demo')
    page.unmount()
  })
})
