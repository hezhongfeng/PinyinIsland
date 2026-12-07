import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import AnswerTile from '@/components/AnswerTile.vue'
import { levels } from '@/data/course'

const island5 = levels.filter((level) => level.island === 5)
const values = [
  ...new Set(island5.flatMap((level) => level.questions.flatMap((q) => q.options))),
]

describe('答案牌不出现汉字与占位符', () => {
  it('灯塔城全部选项都不渲染汉字，也没有兜底占位', () => {
    expect(values).toHaveLength(35)
    for (const value of values) {
      const wrapper = mount(AnswerTile, {
        props: { value, picture: true },
      })
      expect(wrapper.text(), value).not.toMatch(/[\u4e00-\u9fff]/)
      expect(wrapper.html(), value).not.toBe('')
      expect(wrapper.find('.option-fallback').exists(), value).toBe(false)
    }
  })

  it('手指系列用同一只手绘制，不退化成汉字或图片', () => {
    for (const value of ['一根手指', '四根手指', '五根手指']) {
      const wrapper = mount(AnswerTile, {
        props: { value, picture: true },
      })
      expect(wrapper.text(), value).toBe('')
      expect(wrapper.find('.option-art').exists(), value).toBe(true)
      expect(wrapper.find('img').exists(), value).toBe(false)
    }
  })

  it('同一道题的两幅图同类，不混用图片与矢量', () => {
    for (const level of island5) {
      for (const question of level.questions) {
        const kinds = question.options.map((value) => {
          const wrapper = mount(AnswerTile, {
            props: { value, picture: true },
          })
          if (wrapper.find('.option-art').exists()) return 'art'
          if (wrapper.find('img').exists()) return 'photo'
          return 'other'
        })
        expect(
          new Set(kinds).size,
          `${level.id} ${question.target}: ${question.options.join('／')}`,
        ).toBe(1)
      }
    }
  })

  it('四声改成带起点与方向的轨迹图形', () => {
    for (const value of ['平', '升', '降', '降再升']) {
      const wrapper = mount(AnswerTile, {
        props: { value, picture: false },
      })
      expect(wrapper.find('.route-shape').exists(), value).toBe(true)
      expect(wrapper.find('.route-head').exists(), value).toBe(true)
      expect(wrapper.find('.route-boat-hull').exists(), value).toBe(true)
      expect(wrapper.text()).toBe('')
    }
  })

  it('拼音选项仍然按字母显示', () => {
    const wrapper = mount(AnswerTile, {
      props: { value: 'ā', picture: false },
    })
    expect(wrapper.text()).toBe('ā')
  })
})
