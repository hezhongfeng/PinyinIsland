import { describe, expect, it } from 'vitest'
import { levels } from '@/data/course'
import {
  drawnOptions,
  finishArt,
  homeArt,
  islandArt,
  islandArtUrls,
  isletArt,
  nightArt,
  optionArt,
  picturedOptions,
  turtleArt,
} from '@/data/art'

const island5 = levels.filter((level) => level.island === 5)
const values = [
  ...new Set(island5.flatMap((level) => level.questions.flatMap((q) => q.options))),
]

describe('美术映射', () => {
  it('五座岛都有场景图与首页岛屿小图', () => {
    for (let i = 1; i <= 5; i++) {
      expect(islandArt(i)).toBe(`/art/island-${i}.jpg`)
      expect(isletArt(i)).toBe(`/art/islet-${i}.jpg`)
    }
  })

  it('首页、庆祝与终章夜景都有图', () => {
    expect(homeArt).toBe('/art/home.jpg')
    expect(finishArt).toBe('/art/finish.jpg')
    expect(nightArt).toBe('/art/night.jpg')
  })

  it('海龟五态都有图', () => {
    expect(Object.keys(turtleArt).sort()).toEqual([
      'deaf',
      'happy',
      'idle',
      'point',
      'talk',
    ])
  })

  it('灯塔城 35 个选项都有图形：20 张图片 + 15 个矢量', () => {
    expect(values).toHaveLength(35)
    expect(picturedOptions).toHaveLength(20)
    expect(drawnOptions.size).toBe(15)
    for (const value of values) {
      const covered = Boolean(optionArt(value)) || drawnOptions.has(value)
      expect(covered, value).toBe(true)
    }
  })

  it('岛屿离线包带上场景图与该岛用到的选项图', () => {
    expect(islandArtUrls(1)).toContain('/art/island-1.jpg')
    expect(islandArtUrls(1).some((url) => url.startsWith('/art/options/'))).toBe(
      false,
    )
    expect(islandArtUrls(5)).toContain('/art/island-5.jpg')
    expect(islandArtUrls(5)).toContain('/art/night.jpg')
    expect(islandArtUrls(5).some((url) => url.startsWith('/art/options/'))).toBe(
      true,
    )
  })
})
