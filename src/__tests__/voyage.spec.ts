import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useVoyageStore } from '@/stores/voyage'
import { levels } from '@/data/course'
import { clips } from '@/data/voiceClips'

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})
describe('航行进度', () => {
  it('保存提示和位置，靠岸只盖一次章', () => {
    let game = useVoyageStore()
    game.begin('1-1')
    game.run!.phase = 'quiz'
    game.markHelp(true)
    const side = game.run!.flipped
    setActivePinia(createPinia())
    game = useVoyageStore()
    expect(game.run).toMatchObject({ mistakes: 1, helped: true, flipped: side })
    for (let i = 0; i < 4; i++) game.finishQuestion()
    expect(game.chart.completed).toEqual(['1-1'])
    expect(game.chart.log['1-1:0']?.independent).toBe(false)
    expect(game.next?.id).toBe('1-2')
  })
  it('试玩跨岛和重游不移动主线断点', () => {
    const game = useVoyageStore()
    expect(game.begin('2-1')).toBe(false)
    game.data.mode = 'trial'
    game.begin('1-1')
    game.run!.phase = 'quiz'
    for (let i = 0; i < 3; i++) game.finishQuestion()
    expect(game.next?.id).toBe('2-1')
    game.begin('2-1')
    game.begin('1-1')
    expect(game.run?.kind).toBe('replay')
    expect(game.chart.run?.stops[0]?.id).toBe('2-1')
    game.data.mode = 'main'
    expect(game.next?.id).toBe('1-1')
  })
  it('所有练习和提示都有本地音轨', () => {
    expect(levels).toHaveLength(48)
    for (const l of levels) {
      expect(l.questions).toHaveLength(3)
      for (const q of l.questions) {
        for (const line of [
          l.demo,
          l.instruction,
          l.finish,
          q.target,
          ...q.feedback,
        ])
          expect(clips[line]?.length).toBeGreaterThan(0)
      }
    }
  })
})

it('关卡数据与逐关上屏稿中的选项保持一致', async () => {
  const { readFileSync } = await import('node:fs')
  const script = readFileSync('docs/screen-content.md', 'utf8')
  const choices = [...script.matchAll(/^\| [123] \| (.+) \|$/gm)].map((match) =>
    match[1]!
      .split(' | ')
      .find((cell) => cell.includes('／'))!
      .split('／'),
  )
  expect(levels.flatMap((l) => l.questions.map((q) => q.options))).toEqual(
    choices,
  )
})
