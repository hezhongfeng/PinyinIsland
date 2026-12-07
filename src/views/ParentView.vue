<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { islands, levels } from '@/data/course'
import { islandArt } from '@/data/art'
import { useVoyageStore } from '@/stores/voyage'
import { useIslandPacks } from '@/composables/useIslandPacks'

const store = useVoyageStore()
const router = useRouter()
const { ready, downloading, errors, download, refreshPacks } = useIslandPacks()
onMounted(refreshPacks)

const mode = computed(() => (store.data.mode === 'trial' ? '试玩' : '主线'))
const groups = computed(() =>
  islands
    .map((island, i) => ({
      island,
      number: i + 1,
      lessons: store.route.filter((l) => l.island === i + 1),
    }))
    .filter((group) => group.lessons.length),
)
const observations = computed(() => {
  const latest = new Map<string, { helped: boolean; independent: boolean }>()
  for (const r of Object.values(store.chart.log).sort(
    (a, b) => a.time - b.time,
  )) {
    const island = levels.find((l) => l.id === r.id)!.island
    const key = (r.action ?? islands[island - 1]!.action) + ' · ' + r.label
    latest.set(key, {
      helped: r.helped,
      independent: r.independent || !!latest.get(key)?.independent,
    })
  }
  return [...latest.entries()]
})

function state(id: string): 'done' | 'next' | 'locked' {
  if (store.chart.completed.includes(id)) return 'done'
  if (store.next?.id === id) return 'next'
  return 'locked'
}
function status(id: string) {
  const value = state(id)
  if (value === 'done') return '已完成'
  if (value === 'next') return '可以开始'
  return '未解锁'
}
function open(id: string) {
  if (!store.begin(id)) return
  void router.push('/play')
}
function toggleMode() {
  store.data.mode = store.data.mode === 'main' ? 'trial' : 'main'
}
</script>
<template>
  <main class="parent">
    <header class="parent-head">
      <h1>家长中心</h1>
      <button type="button" class="secondary" @click="router.push('/')">
        返回孩子界面
      </button>
    </header>

    <section>
      <h2>航行进度</h2>
      <p>
        {{ mode }}已完成 {{ store.chart.completed.length }} /
        {{ store.route.length }} 关
      </p>
      <p>当前学习路线：{{ mode }}</p>
      <button type="button" class="secondary" @click="toggleMode">
        切换到{{ store.data.mode === 'main' ? '试玩' : '主线' }}
      </button>
    </section>

    <section>
      <h2>关卡</h2>
      <p>已完成的关卡可以重玩，重玩不会移动主线断点。</p>
      <div v-for="group in groups" :key="group.number" class="group">
        <div class="group-head">
          <img
            class="island-thumb"
            :src="islandArt(group.number)"
            :alt="group.island.name"
            width="48"
            height="48"
            loading="lazy"
          />
          <h3>
            第{{ ['一', '二', '三', '四', '五'][group.number - 1] }}座岛 ·
            {{ group.island.name }}
          </h3>
        </div>
        <button
          v-for="lesson in group.lessons"
          :key="lesson.id"
          type="button"
          class="lesson-row"
          :class="{
            'is-done': state(lesson.id) === 'done',
            'is-next': state(lesson.id) === 'next',
          }"
          :disabled="state(lesson.id) === 'locked'"
          @click="open(lesson.id)"
        >
          {{ lesson.id }}　{{ lesson.title }}
          <span>{{ status(lesson.id) }}</span>
        </button>
      </div>
    </section>

    <section>
      <h2>学习记录</h2>
      <p v-if="store.chart.heard?.length">
        听过　{{ store.chart.heard.join('、') }}
      </p>
      <p v-if="!observations.length">完成一道题后，这里会留下学习记录。</p>
      <div
        v-for="[label, state] in observations"
        :key="label"
        class="lesson-row"
      >
        {{ label }}
        <span>{{ state.helped ? '下次一起练' : '独立认出过' }}</span>
      </div>
    </section>

    <section>
      <h2>声音</h2>
      <label class="toggle">
        <input v-model="store.data.sound" type="checkbox" />
        播放奖励音效
      </label>
    </section>

    <section>
      <h2>离线岛屿</h2>
      <p>先下载，再出航。离线也能听示范、做练习、看插画。</p>
      <div v-for="(island, i) in islands" :key="i" class="lesson-row">
        <strong>{{ island.name }}</strong>
        <button
          type="button"
          class="secondary"
          :disabled="ready.includes(i + 1) || downloading.includes(i + 1)"
          @click="download(i + 1)"
        >
          {{
            ready.includes(i + 1)
              ? '已下载'
              : downloading.includes(i + 1)
                ? '下载中…'
                : errors.includes(i + 1)
                  ? '重试'
                  : '下载'
          }}
        </button>
      </div>
    </section>
  </main>
</template>
