import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import AnswerTile from '@/components/AnswerTile.vue'
import { levels } from '@/data/course'

const island5 = levels.filter((level) => level.island === 5)
const values = [
  ...new Set(island5.flatMap((level) => level.questions.flatMap((q) => q.options))),
]

describe('答案牌零汉字', () => {
  it('灯塔城全部选项都不渲染汉字', () => {
    expect(values).toHaveLength(35)
    for (const value of values) {
      const wrapper = mount(AnswerTile, {
        props: { value, picture: true },
      })
      expect(wrapper.text(), value).not.toMatch(/[\u4e00-\u9fff]/)
      expect(wrapper.html(), value).not.toBe('')
    }
  })

  it('四根手指用图片而不是汉字「四」', () => {
    const wrapper = mount(AnswerTile, {
      props: { value: '四根手指', picture: true },
    })
    expect(wrapper.text()).toBe('')
    expect(wrapper.get('img').attributes('src')).toBe('/pictures/four.jpg')
  })

  it('四声改成轨迹图形', () => {
    for (const value of ['平', '升', '降', '降再升']) {
      const wrapper = mount(AnswerTile, {
        props: { value, picture: false },
      })
      expect(wrapper.find('.route-shape').exists(), value).toBe(true)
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
