<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useVoyageStore } from '@/stores/voyage'
import { islands, learningTarget } from '@/data/course'
import { useVoice } from '@/composables/useVoice'
import LessonScene from '@/components/LessonScene.vue'
import { useIslandPacks } from '@/composables/useIslandPacks'
import AnswerTile from '@/components/AnswerTile.vue'
const store = useVoyageStore()
const router = useRouter()
const voice = useVoice()
const ready = ref(false)
const busy = ref(false)
const notice = ref('')
const feedback = ref('')
const reward = ref('')
const direction = ref('')
const held = ref<typeof store.level>()
let active = true
const lesson = computed(() => held.value ?? store.level)
const options = computed(() =>
  store.run?.flipped
    ? store.question?.options.slice().reverse()
    : store.question?.options,
)
const demoSamples = computed(() =>
  (lesson.value?.questions ?? []).filter(
    (q, i, items) =>
      items.findIndex((other) => other.target === q.target) === i,
  ),
)
const demoIndex = ref(0)
const { ready: packs } = useIslandPacks()
const demoQuestion = computed(
  () => demoSamples.value[demoIndex.value] ?? demoSamples.value[0],
)
async function sample(index: number) {
  demoIndex.value = index
  const l = lesson.value
  const q = demoSamples.value[index]
  if (!q || !l) return
  if (await voice.speak(q.target)) store.heard(learningTarget(l, q))
}
async function prompt(full = false) {
  if (!store.level || !store.question) return
  ready.value = false
  const lines =
    store.level.island === 5
      ? [store.level.instruction]
      : [...(full ? [store.level.instruction] : []), store.question.target]
  const target = learningTarget(store.level, store.question)
  ready.value = await voice.speak(...lines)
  if (ready.value && store.level?.island !== 5) store.heard(target)
}
function start() {
  if (!store.run) return
  store.run.phase = 'quiz'
  notice.value = ''
  void prompt(true)
}
async function hint(wrong: boolean) {
  if (!store.run || !store.question || !store.level) return
  store.markHelp(wrong)
  busy.value = true
  notice.value = '再选一次'
  const firstImageMiss =
    store.level.island === 5 && wrong && store.run.mistakes === 1
  const seq = firstImageMiss
    ? ['再看看这块路牌。']
    : [...store.question.feedback, '再选一次。']
  if (firstImageMiss || store.level.island === 5) {
    if (!firstImageMiss) feedback.value = store.question.options[0]!
    await voice.speak(...seq)
  } else {
    const q = store.question
    feedback.value = q.options[1]!
    if (await voice.speak(q.feedback[0]!)) {
      feedback.value = q.options[0]!
      await voice.speak(q.target, '再选一次。')
    }
  }
  feedback.value = ''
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
  held.value = store.level
  const target = store.question.target
  busy.value = true
  ready.value = false
  notice.value = [
    '灯塔亮啦！',
    '海鸥起飞啦！',
    '小船过桥啦！',
    '信送到啦！',
    '灯亮啦！',
  ][store.level.island - 1]!
  store.finishQuestion()
  await voice.speak(target)
  if (!active) return
  if (store.data.sound) await voice.speak('叮')
  if (!active) return
  held.value = undefined
  notice.value = ''
  busy.value = false
  if (store.run?.phase === 'finish') await voice.speak(store.level!.finish)
  else if (store.run?.kind === 'review') await prompt(true)
  else await prompt()
}
function next() {
  if (!store.next || store.run?.kind !== 'course') {
    void router.push('/')
    return
  }
  if (!navigator.onLine && !packs.value.includes(store.next.island)) {
    notice.value = '这座岛还没下载，请回海图。'
    return
  }
  demoIndex.value = 0
  store.begin(store.next.id)
  voice.speak(store.level!.demo)
}
onMounted(async () => {
  if (!store.run || !store.level) {
    void router.replace('/')
    return
  }
  if (store.run.phase === 'demo') {
    const first = store.level.id === '1-1' && !store.chart.completed.length
    await voice.speak(
      ...(first ? ['我们一起送小船回家吧！'] : []),
      store.level.demo,
    )
  } else if (store.run.phase === 'quiz') void prompt(true)
})
onUnmounted(() => {
  active = false
})
</script>
<template>
  <main
    v-if="lesson && store.run"
    class="game"
    :data-island="lesson.island"
    :class="{ night: lesson.id === '5-9' }"
  >
    <nav class="game-nav">
      <RouterLink to="/">‹　回海图</RouterLink
      ><strong>{{ islands[lesson.island - 1]?.name }}</strong
      ><span>{{ lesson.id }}</span>
    </nav>
    <div class="play-card" :class="{ celebrate: !!held }">
      <LessonScene
        :lesson="lesson"
        :reward="held ? reward : ''"
        :route-shape="direction"
        :step="store.run.step"
        :total="store.run.stops.length"
        :show-progress="store.run.phase === 'quiz'"
      />
      <section class="deck" aria-live="polite">
        <template v-if="held"
          ><h1>{{ notice }}</h1></template
        >
        <template v-else-if="store.run.phase === 'demo'"
          ><small>出航准备</small>
          <h1>{{ lesson.title }}</h1>
          <p>{{ lesson.demo }}</p>
          <div
            v-if="lesson.island === 1 && demoQuestion"
            class="mouth-demo"
            :data-vowel="demoQuestion.options[0]"
            :aria-label="'口型示意 ' + demoQuestion.options[0]"
          >
            <i></i>
          </div>
          <div v-if="demoQuestion" class="samples">
            <button
              v-for="(q, index) in demoSamples"
              :key="index"
              :aria-label="'听示范 ' + q.target"
              @click="sample(index)"
            >
              <AnswerTile
                v-if="lesson.island === 5"
                :value="q.options[0]!"
                picture
              />
              <span v-else-if="lesson.island === 3"
                >{{ q.options[0] }} + {{ q.hull }}</span
              >
              <span v-else>{{ q.target }}</span>
            </button>
          </div>
          <div
            v-if="lesson.island === 3 && demoQuestion"
            class="reading pinyin"
          >
            {{ demoQuestion.target }}
          </div>
          <button class="secondary" @click="voice.speak(lesson.demo)">
            ◖))　再听一次
          </button>
          <button class="primary" @click="start">开始练习　→</button>
        </template>
        <template v-else-if="store.run.phase === 'finish'"
          ><small>{{
            store.run.kind === 'review' ? '漂流瓶复习完成' : '已靠岸'
          }}</small>
          <h1>{{ lesson.finish }}</h1>
          <p v-if="notice">{{ notice }}</p>
          <button class="secondary" @click="router.push('/')">回海图</button>
          <button
            v-if="store.next && store.run.kind === 'course'"
            class="primary"
            @click="next"
          >
            再去一站　→
          </button>
        </template>
        <template v-else-if="store.question"
          ><h1>{{ lesson.instruction }}</h1>
          <div
            v-if="lesson.island === 3 || lesson.island === 5"
            class="reading pinyin"
          >
            {{ store.question.hull || store.question.target }}
          </div>
          <button class="secondary" :disabled="busy" @click="prompt()">
            {{ voice.playing.value ? '◖))　播放中' : '◖))　再听一次' }}
          </button>
          <button
            v-if="lesson.island === 5"
            class="secondary"
            :disabled="busy"
            @click="hint(false)"
          >
            听提示
          </button>
          <div class="answers">
            <button
              v-for="option in options"
              :key="option"
              :aria-label="option"
              :disabled="!ready || busy"
              :class="{ highlight: option === feedback }"
              @click="answer(option)"
            >
              <AnswerTile :value="option" :picture="lesson.island === 5" />
            </button>
          </div>
          <p v-if="notice">{{ notice }}</p>
        </template>
        <p v-if="voice.failed.value" role="alert">
          声音还没准备好，请点“再听一次”。
        </p>
      </section>
    </div>
  </main>
</template>
