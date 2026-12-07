import lessons from './levels.json'

export interface Question {
  target: string
  options: string[]
  feedback: string[]
  hull: string
  reading?: boolean
  example?: { sign: string; picture: string; line: string }
}
export type Lesson = Omit<(typeof lessons)[number], 'questions'> & { questions: Question[] }
export const levels: Lesson[] = lessons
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
export const readingInstruction = '看看路牌，点一幅图。'
export const flightDemo = ['ā，平平地飞。', 'á，往上飞。']

export function isReading(level: Lesson, question: Question) {
  return level.island === 5 || !!question.reading
}

export function learningTarget(level: Lesson, question: Question) {
  if (isReading(level, question)) return question.target
  if (level.island === 2) {
    const marks = ['\u0304', '\u0301', '\u030c', '\u0300']
    return ['一声', '二声', '三声', '四声'][
      marks.findIndex((m) => question.target.normalize('NFD').includes(m))
    ]!
  }
  return level.island < 4 ? question.options[0]! : question.target
}
