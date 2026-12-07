<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useVoyageStore } from '@/stores/voyage'
import { islands, levels, type Mode } from '@/data/course'
import { useIslandPacks } from '@/composables/useIslandPacks'
const store = useVoyageStore()
const router = useRouter()
const selected = ref(0)
const message = ref('')
const bottle = ref(false)
const { ready, refreshPacks } = useIslandPacks()
onMounted(refreshPacks)
const available = () => (navigator.onLine ? [1, 2, 3, 4, 5] : ready.value)
const pending = computed(
  () => store.chart.run && store.chart.run.phase !== 'finish',
)
const today = () => new Date().toLocaleDateString('en-CA')
function play(id: string) {
  message.value = ''
  if (!available().includes(Number(id.split('-')[0]))) {
    message.value = '这座岛还没下载，联网后可以出航。'
    return
  }
  if (store.begin(id)) void router.push('/play')
}
function depart(mode: Mode, skipBottle = false) {
  store.data.mode = mode
  if (
    !skipBottle &&
    !pending.value &&
    store.chart.reviewDay !== today() &&
    store.reviewStops(available()).length
  ) {
    bottle.value = true
    store.chart.reviewDay = today()
    return
  }
  if (store.next) play(store.next.id)
  else selected.value = 1
}
function closeSheet() {
  selected.value = 0
  bottle.value = false
}
function skipReview() {
  closeSheet()
  depart(store.data.mode, true)
}
function selectLesson(id: string) {
  closeSheet()
  play(id)
}
function openBottle() {
  const stops = store.reviewStops(available())
  bottle.value = false
  if (!stops.length) return depart(store.data.mode, true)
  store.review(stops)
  void router.push('/play')
}
const count = (i: number) => levels.filter((l) => l.island === i).length
</script>
<template>
  <main class="shell">
    <section class="hero">
      <div class="hero-copy">
        <span class="route-tag"
          ><i></i
          >{{
            store.chart.completed.length ? '航行进行中' : '第一站 · 贝壳湾'
          }}</span
        >
        <h1>{{ store.next ? '拼音岛，出发！' : '小海龟到家啦！' }}</h1>
        <p>陪小海龟听拼音、点灯塔，<br />一座岛一座岛地找到回家的路。</p>
        <button class="primary" @click="depart(store.data.mode)">
          {{
            store.next
              ? pending || store.chart.completed.length
                ? '接着出航'
                : '上船出发'
              : '重游海岛'
          }}
          <span>→</span>
        </button>
      </div>
    </section>
    <p v-if="message" role="alert" class="note">{{ message }}</p>
    <section class="course">
      <header class="section-title">
        <div>
          <h2>我的航海图</h2>
          <p>
            {{
              store.data.mode === 'main' ? '沿着航线，逐岛探索' : '三站试玩航线'
            }}
          </p>
        </div>
        <span class="stamp"
          >⚑　{{ store.chart.completed.length }} /
          {{ store.route.length }} 关</span
        >
      </header>
      <div class="island-grid">
        <button
          v-for="(island, index) in islands"
          :key="island.name"
          class="island-card"
          :class="{ current: store.next?.island === index + 1 }"
          @click="selected = index + 1"
        >
          <img :src="'/island-' + (index + 1) + '.jpg'" alt="" />
          <span class="card-text"
            ><small
              >第{{ ['一', '二', '三', '四', '五'][index] }}座岛 ·
              {{ count(index + 1) }} 关</small
            ><strong>{{ island.name }}</strong
            ><span>{{ island.skill }}</span></span
          >
          <span class="card-action"
            >{{
              store.next?.island === index + 1
                ? '当前港口'
                : store.chart.completed.some((id) =>
                      id.startsWith(index + 1 + '-'),
                    )
                  ? '已到访'
                  : '待探索'
            }}　›</span
          >
        </button>
      </div>
      <button
        class="mode-switch"
        @click="depart(store.data.mode === 'main' ? 'trial' : 'main')"
      >
        {{ store.data.mode === 'main' ? '体验三站短航线' : '返回完整主线' }} →
      </button>
    </section>
    <dialog
      :open="!!selected || bottle"
      v-if="selected || bottle"
      class="sheet"
      @keydown.esc="closeSheet"
    >
      <button
        class="close"
        aria-label="关闭"
        @click="closeSheet"
      >
        ×
      </button>
      <template v-if="bottle"
        ><h2>一封漂流瓶来信</h2>
        <p>老朋友想和你再玩两题。</p>
        <button class="primary" @click="openBottle">打开看看</button>
        <button
          class="secondary"
          @click="skipReview"
        >
          先出航
        </button></template
      >
      <template v-else
        ><h2>{{ islands[selected - 1]?.name }}</h2>
        <p>{{ islands[selected - 1]?.action }}</p>
        <button
          v-for="l in store.route.filter((l) => l.island === selected)"
          :key="l.id"
          class="lesson-row"
          :disabled="
            !store.chart.completed.includes(l.id) && store.next?.id !== l.id
          "
          @click="selectLesson(l.id)"
        >
          {{ l.id }}　{{ l.title }}
          <span>{{
            store.chart.completed.includes(l.id)
              ? '✓'
              : l.id === store.next?.id
                ? '出航 →'
                : '待解锁'
          }}</span>
        </button>
        <p v-if="!store.route.some((l) => l.island === selected)">
          这座岛在完整主线中开放。
        </p></template
      >
    </dialog>
  </main>
</template>
