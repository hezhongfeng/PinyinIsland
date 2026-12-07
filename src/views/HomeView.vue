<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useVoyageStore } from '@/stores/voyage'
import { useIslandPacks } from '@/composables/useIslandPacks'
import { useDepart } from '@/composables/useDepart'
import { useLongPress } from '@/composables/useLongPress'
import AppIcon from '@/components/AppIcon.vue'
import GraphicButton from '@/components/GraphicButton.vue'
import TurtleGuide from '@/components/TurtleGuide.vue'

const store = useVoyageStore()
const router = useRouter()
const { refreshPacks } = useIslandPacks()
const { depart } = useDepart()
const blocked = ref(false)
const current = computed(() => store.next?.island ?? 0)
const done = computed(
  () => new Set(store.chart.completed.map((id) => Number(id.split('-')[0]))),
)
const mood = computed(() => {
  if (blocked.value) return 'point-home'
  if (!store.next) return 'happy'
  return 'idle'
})
const { progress, begin, stop, consumeClick } = useLongPress(() => {
  void router.push('/parent')
})

onMounted(refreshPacks)

function go() {
  blocked.value = false
  if (depart() === 'blocked') {
    blocked.value = Boolean(store.next)
    return
  }
  void router.push('/play')
}
</script>
<template>
  <main class="screen home">
    <div class="home-map">
      <span class="sun-disc" aria-hidden="true"></span>
      <img
        class="home-island"
        :src="'/island-' + (current || 5) + '.jpg'"
        alt=""
        width="512"
        height="512"
      />
      <span class="home-boat" aria-hidden="true"><AppIcon name="boat" /></span>
    </div>
    <div class="chain" aria-hidden="true">
      <i
        v-for="n in 5"
        :key="n"
        :class="{ done: done.has(n), now: n === current }"
      ></i>
    </div>
    <div class="dock">
      <button
        type="button"
        class="turtle-btn"
        aria-label="长按三秒打开家长中心"
        @pointerdown.prevent="begin"
        @pointerup="stop"
        @pointerleave="stop"
        @pointercancel="stop"
        @keydown.enter.prevent="begin"
        @keydown.space.prevent="begin"
        @keyup="stop"
        @blur="stop"
        @contextmenu.prevent
        @click="consumeClick()"
      >
        <TurtleGuide :mood="mood" :hold="progress" />
      </button>
      <GraphicButton
        label="出发"
        icon="play"
        size="xl"
        tone="sun"
        :pulse="blocked"
        @click="go"
      />
    </div>
  </main>
</template>
