<script setup lang="ts">
import { computed } from 'vue'
import { isletArt } from '@/data/art'
import { islets } from '@/data/homeMap'
import AppIcon from './AppIcon.vue'

const props = defineProps<{
  /** 已完成的岛号。 */
  done: number[]
  /** 当前要去的岛号；0 表示已到家。 */
  current: number
}>()

const route = computed(() =>
  islets.map((s, i) => `${i === 0 ? 'M' : 'L'}${s.x} ${s.y}`).join(' '),
)

/** 船停在当前岛旁；到家后停在终点岛。 */
const boat = computed(() => islets[props.current ? props.current - 1 : islets.length - 1]!)

const home = computed(() => props.current === 0)
const last = islets[islets.length - 1]!
</script>

<template>
  <div class="chart" aria-hidden="true">
    <svg class="chart-route" viewBox="0 0 100 100" preserveAspectRatio="none">
      <path :d="route" />
    </svg>

    <div
      v-for="spot in islets"
      :key="spot.island"
      class="chart-islet"
      :class="{ done: done.includes(spot.island), now: current === spot.island }"
      :style="{ left: spot.x + '%', top: spot.y + '%' }"
    >
      <img
        :src="isletArt(spot.island)"
        alt=""
        width="160"
        height="160"
        loading="lazy"
      />
      <span v-if="done.includes(spot.island)" class="chart-lamp"></span>
    </div>

    <!-- 具象帆船：船身、桅杆、两面帆、旗与水线 -->
    <svg
      class="chart-boat"
      viewBox="0 0 48 48"
      :style="{ left: boat.x + '%', top: boat.y + '%' }"
    >
      <path class="chart-boat-wave" d="M4 45c4-3 8 3 12 0s8 3 12 0 8 3 12 0" />
      <path class="chart-boat-hull" d="M6 33h36l-6 9H12z" />
      <path class="chart-boat-mast" d="M24 33V7" />
      <path class="chart-boat-sail" d="M25 10 38 30H25z" />
      <path class="chart-boat-sail" d="M22 15 12 30h10z" />
      <path class="chart-boat-flag" d="M24 6l8 3-8 3z" />
    </svg>

    <!-- 到家：终点岛上方亮起家门 -->
    <span
      v-if="home"
      class="chart-home"
      :style="{ left: last.x + '%', top: last.y + '%' }"
    >
      <AppIcon name="home" />
    </span>
  </div>
</template>
