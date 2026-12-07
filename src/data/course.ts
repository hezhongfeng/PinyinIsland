import lessons from './levels.json'

export const levels = lessons
export type Lesson = (typeof levels)[number]
export type Question = Lesson['questions'][number]
export const islands = [
  { name: '贝壳湾', skill: '单韵母', action: '听音点灯' },
  { name: '海浪岛', skill: '四个声调', action: '听调引路' },
  { name: '风帆港', skill: '声母拼读', action: '听音选帆' },
  { name: '回声群岛', skill: '复合韵母', action: '听音送信' },
  { name: '灯塔城', skill: '综合拼读', action: '读图找家' },
]
export const trial = levels.filter((l) => ['1-1', '2-1', '3-1'].includes(l.id))
export type Mode = 'main' | 'trial'
export function itinerary(mode: Mode) {
  return mode === 'trial' ? trial : levels
}
export function learningTarget(level: Lesson, question: Question) {
  if (level.island === 2) {
    const marks = ['\u0304', '\u0301', '\u030c', '\u0300']
    return ['一声', '二声', '三声', '四声'][
      marks.findIndex((m) => question.target.normalize('NFD').includes(m))
    ]!
  }
  return level.island < 4 ? question.options[0]! : question.target
}
