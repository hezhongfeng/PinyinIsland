<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useVoyageStore } from '@/stores/voyage'
import { flightDemo, isReading, learningTarget, readingInstruction } from '@/data/course'
import { useVoice } from '@/composables/useVoice'
import { useDepart } from '@/composables/useDepart'
import AppIcon from '@/components/AppIcon.vue'
import AnswerTile from '@/components/AnswerTile.vue'
import GraphicButton from '@/components/GraphicButton.vue'
import LessonScene from '@/components/LessonScene.vue'
import RouteShape from '@/components/RouteShape.vue'
import SpeakerButton from '@/components/SpeakerButton.vue'
import TurtleGuide from '@/components/TurtleGuide.vue'

const store = useVoyageStore()
const router = useRouter()
const { playing, failed, speak } = useVoice()
const { canPlay, continueMain } = useDepart()

const ready = ref(false)
const busy = ref(false)
const feedback = ref('')
const wrong = ref('')
const reward = ref('')
const rewardPicture = ref('')
const direction = ref('')
const blocked = ref(false)
/** 正在演示正确操作：值为正确项，指向标记与按下态都挂在这一项上。 */
const demoing = ref('')
/** 复习题开场的图形过渡。 */
const rewinding = ref(false)
const held = ref<typeof store.level>()
let active = true
let reviewTimer: number | undefined
let demoTimer: number | undefined
let rewindTimer: number | undefined

const lesson = computed(() => held.value ?? store.level)
const reading = computed(() => !!store.level && !!store.question && isReading(store.level, store.question))
const example = computed(() =>
  store.run?.phase === 'quiz' && store.run.kind !== 'review' && !store.run.exampleSeen
    ? store.question?.example : undefined,
)
const showingExample = ref(false)
const flying = ref(-1)
let demoSequence = 0

async function opening(...intro: string[]) {
  const sequence = ++demoSequence
  if (!lesson.value) return
  if (lesson.value.id !== '2-1') {
    await speak(...intro, lesson.value.demo)
    return
  }
  for (const [index, line] of flightDemo.entries()) {
    flying.value = index
    const finished = await speak(line)
    if (sequence !== demoSequence || !active) return
    if (!finished) break
  }
  flying.value = -1
}

const options = computed(() =>
  store.run?.flipped
    ? store.question?.options.slice().reverse()
    : store.question?.options,
)
const demoSamples = computed(() =>
  (lesson.value?.questions ?? []).filter(
    (q, i, items) => !q.reading && items.findIndex((other) => other.target === q.target) === i,
  ),
)
const demoIndex = ref(0)
const demoQuestion = computed(
  () => demoSamples.value[demoIndex.value] ?? demoSamples.value[0],
)
const mood = computed(() => {
  if (held.value) return 'happy'
  if (demoing.value) return 'point'
  if (failed.value) return 'deaf'
  if (blocked.value) return 'point-home'
  if (playing.value) return 'talk'
  return 'idle'
})

async function sample(index: number) {
  demoIndex.value = index
  const current = lesson.value
  const question = demoSamples.value[index]
  if (!question || !current) return
  const sequence = ++demoSequence
  if (current.id === '2-1') flying.value = index
  if (await speak(question.target)) store.heard(learningTarget(current, question))
  if (sequence === demoSequence) flying.value = -1
}

async function prompt(full = false) {
  if (!store.level || !store.question) return
  ready.value = false
  const model = example.value
  if (model) {
    showingExample.value = true
    const finished = await speak(model.line)
    if (!active || !finished) return
    store.run!.exampleSeen = true
    showingExample.value = false
  }
  const lines =
    reading.value
      ? [store.question.reading ? readingInstruction : store.level.instruction]
      : [...(full ? [store.level.instruction] : []), store.question.target]
  const target = learningTarget(store.level, store.question)
  ready.value = await speak(...lines)
  if (ready.value && !reading.value) store.heard(target)
}

function start() {
  if (!store.run) return
  demoSequence++
  flying.value = -1
  store.run.phase = 'quiz'
  void prompt(true)
}

/** 二次选错：演示一次正确操作，然后让孩子自己点（docs/screen-content.md:9）。 */
function demonstrate() {
  const correct = store.question?.options[0]
  if (!correct) return
  demoing.value = correct
  demoTimer = window.setTimeout(() => {
    demoing.value = ''
    demoTimer = undefined
  }, 1400)
}

async function hint(miss: boolean) {
  if (busy.value || !ready.value || !store.run || !store.question || !store.level) return
  store.markHelp(miss)
  busy.value = true
  if (miss) {
    wrong.value = store.question.options[1] ?? ''
    window.setTimeout(() => {
      wrong.value = ''
    }, 500)
  }
  const firstImageMiss =
    reading.value && miss && store.run.mistakes === 1
  const seq = firstImageMiss
    ? ['再看看这块路牌。']
    : [...store.question.feedback, '再选一次。']
  if (reading.value) {
    if (!firstImageMiss) feedback.value = store.question.options[0]!
    await speak(...seq)
  } else {
    const question = store.question
    feedback.value = question.options[1]!
    if (await speak(question.feedback[0]!)) {
      feedback.value = question.options[0]!
      await speak(question.target, '再选一次。')
    }
  }
  feedback.value = ''
  // 第二次及以后选错：光靠语音「再选一次」孩子不知道点哪，演示一次正确操作。
  if (active && ((!miss && reading.value) || (miss && store.run.mistakes >= 2))) demonstrate()
  busy.value = false
}

async function answer(value: string) {
  if (busy.value || !ready.value || !store.question || !store.level) return
  if (value !== store.question.options[0]) {
    await hint(true)
    return
  }
  reward.value = store.question.target
  direction.value = store.question.options[0]!
  rewardPicture.value = reading.value ? direction.value : ''
  held.value = store.level
  const target = store.question.target
  busy.value = true
  ready.value = false
  store.finishQuestion()
  await speak(target)
  if (!active) return
  if (store.data.sound) await speak('叮')
  if (!active) return
  held.value = undefined
  busy.value = false
  if (store.run?.phase === 'finish') {
    await speak(store.level!.finish)
    if (active && store.run?.kind === 'review') {
      reviewTimer = window.setTimeout(() => void finishReview(), 2600)
    }
  } else {
    await prompt(store.run?.kind === 'review')
  }
}

function advance() {
  if (store.run?.kind !== 'course') {
    void router.push('/')
    return
  }
  const next = store.next
  if (!next || !canPlay(next.id) || !store.begin(next.id)) {
    blocked.value = true
    return
  }
  blocked.value = false
  demoIndex.value = 0
  void opening()
}

async function finishReview() {
  if (reviewTimer !== undefined) {
    window.clearTimeout(reviewTimer)
    reviewTimer = undefined
  }
  if (!active) return
  if (continueMain() === 'blocked') {
    blocked.value = true
    return
  }
  blocked.value = false
  demoIndex.value = 0
  if (store.run?.phase === 'demo') await opening()
  else if (store.run?.phase === 'quiz') await prompt(true)
}

/** 复习题开场：给一段图形过渡，避免上一题还在岛 5 选图、下一题突然变成岛 1 听音。 */
function rewind() {
  rewinding.value = true
  rewindTimer = window.setTimeout(() => {
    rewinding.value = false
    rewindTimer = undefined
  }, 1300)
}

onMounted(async () => {
  if (!store.run || !store.level) {
    void router.replace('/')
    return
  }
  if (store.run.phase === 'demo') {
    const first = store.level.id === '1-1' && !store.chart.completed.length
    await opening(...(first ? ['我们一起送小船回家吧！'] : []))
  } else if (store.run.phase === 'quiz') {
    if (store.run.kind === 'review') rewind()
    void prompt(true)
  }
})

onUnmounted(() => {
  active = false
  if (reviewTimer !== undefined) window.clearTimeout(reviewTimer)
  if (demoTimer !== undefined) window.clearTimeout(demoTimer)
  if (rewindTimer !== undefined) window.clearTimeout(rewindTimer)
})
</script>
<template>
  <main
    v-if="lesson && store.run"
    class="screen game"
    :class="{ night: lesson.id === '5-9' }"
    :data-island="lesson.island"
    :data-phase="held ? 'quiz' : store.run.phase"
  >
    <div class="game-top">
      <GraphicButton
        class="home-btn"
        label="回首页"
        text="回家"
        icon="home"
        size="md"
        tone="card"
        :attention="blocked"
        @click="router.push('/')"
      />
      <TurtleGuide class="game-turtle" :mood="mood" />
    </div>
    <div class="stage">
      <LessonScene
        :lesson="lesson"
        :reward="held ? reward : ''"
        :reward-picture="rewardPicture"
        :route-shape="direction"
        :step="store.run.step"
        :total="store.run.stops.length"
        :show-progress="store.run.phase === 'quiz'"
        :sign="!held && reading && store.run.phase === 'quiz'"
        :celebrate="!!held"
        :finished="store.run.phase === 'finish'"
        :hull="store.question?.hull || ''"
        :sign-text="showingExample ? example?.sign : store.question?.target"
        @hint="hint(false)"
      />
      <div v-if="rewinding" class="rewind-veil" aria-hidden="true">
        <AppIcon name="rewind" />
      </div>
      <div
        v-if="!held && store.run.phase === 'finish'"
        class="stamp-seal"
        aria-hidden="true"
      >
        <AppIcon name="stamp" />
      </div>
    </div>

    <section class="deck">
      <template v-if="held">
        <div class="celebrate-mark"><AppIcon name="spark" /></div>
      </template>

      <template v-else-if="store.run.phase === 'demo'">
        <div v-if="demoQuestion" :class="lesson.id === '2-1' ? 'answers' : 'samples'">
          <button
            v-for="(question, index) in demoSamples"
            :key="question.target + index"
            type="button"
            :class="lesson.id === '2-1' ? ['answer', { highlight: flying === index }] : 'sample'"
            :aria-label="'听示范 ' + question.target"
            @click="sample(index)"
          >
            <RouteShape
              v-if="lesson.id === '2-1'"
              :value="index === 0 ? 'flat' : 'rise'"
              :flying="flying === index"
            />
            <AnswerTile
              v-else-if="lesson.island === 5"
              :value="question.options[0]!"
              :picture="true"
            />
            <span v-else-if="lesson.island === 3" class="sample-text pinyin"
              >{{ question.options[0] }} + {{ question.hull }}</span
            >
            <span v-else class="sample-text pinyin">{{
              question.target
            }}</span>
          </button>
        </div>
        <div
          v-if="lesson.island === 1 && demoQuestion"
          class="mouth-demo"
          :data-vowel="demoQuestion.options[0]"
          aria-hidden="true"
        >
          <i></i>
        </div>
        <div class="row">
          <SpeakerButton
            :playing="playing"
            :failed="failed"
            label="再听示范"
            @click="opening()"
          />
          <GraphicButton
            label="开始练习"
            text="开始"
            icon="play"
            size="xl"
            @click="start"
          />
        </div>
      </template>

      <template v-else-if="store.run.phase === 'finish'">
        <div class="row">
          <GraphicButton
            v-if="store.next && store.run.kind === 'course'"
            label="下一站"
            text="下一站"
            icon="arrow"
            size="xl"
            @click="advance"
          />
          <GraphicButton
            v-else-if="store.run.kind === 'review'"
            label="继续"
            text="继续"
            icon="arrow"
            size="xl"
            @click="finishReview"
          />
          <GraphicButton
            label="回首页"
            text="回家"
            icon="home"
            size="lg"
            tone="card"
            :attention="blocked"
            @click="router.push('/')"
          />
        </div>
      </template>

      <template v-else-if="store.question">
        <SpeakerButton
          :playing="playing"
          :failed="failed"
          :disabled="busy || playing"
          @click="prompt()"
        />
        <div v-if="showingExample && example" class="answers">
          <div class="answer highlight">
            <span class="pointing-hand"><AppIcon name="point" /></span>
            <AnswerTile :value="example.picture" :picture="true" />
          </div>
        </div>
        <div v-else class="answers">
          <button
            v-for="option in options"
            :key="option"
            type="button"
            class="answer"
            :aria-label="option"
            :disabled="!ready || busy"
            :class="{
              highlight: option === feedback,
              shake: option === wrong,
              'is-ready': ready && !busy,
              'is-demo': option === demoing,
            }"
            @click="answer(option)"
          >
            <span v-if="option === demoing" class="pointing-hand" aria-hidden="true">
              <AppIcon name="point" />
            </span>
            <AnswerTile :value="option" :picture="reading" />
          </button>
        </div>
      </template>
    </section>
  </main>
</template>
