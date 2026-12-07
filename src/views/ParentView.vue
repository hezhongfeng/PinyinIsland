<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { islands, levels } from '@/data/course'
import { useVoyageStore } from '@/stores/voyage'
import { useIslandPacks } from '@/composables/useIslandPacks'
const store = useVoyageStore()
const { ready, downloading, errors, download, refreshPacks } = useIslandPacks()
onMounted(refreshPacks)
const observations = computed(() => {
  const latest = new Map<string, { helped: boolean; independent: boolean }>()
  for (const r of Object.values(store.chart.log).sort(
    (a, b) => a.time - b.time,
  )) {
    const island = levels.find((l) => l.id === r.id)!.island
    const key = islands[island - 1]!.action + ' · ' + r.label
    latest.set(key, {
      helped: r.helped,
      independent: r.independent || !!latest.get(key)?.independent,
    })
  }
  return [...latest.entries()]
})
</script>
<template>
  <main class="parent shell">
    <h1>家长中心</h1>
    <section>
      <h2>航行记录</h2>
      <p>
        {{ store.data.mode === 'trial' ? '试玩' : '主线' }}已完成
        {{ store.chart.completed.length }} 关
      </p>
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
      <label
        ><input v-model="store.data.sound" type="checkbox" />
        播放奖励音效</label
      >
    </section>
    <section>
      <h2>离线岛屿</h2>
      <p>先下载，再出航。离线也能听示范、做练习。</p>
      <div v-for="(island, i) in islands" :key="i" class="lesson-row">
        <strong>{{ island.name }}</strong
        ><button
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
