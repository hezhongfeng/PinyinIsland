<script setup lang="ts">
import { computed } from 'vue'

/**
 * 四声轨迹：起点是一艘小船，终点是一枚箭头，
 * 孩子能看出「从哪里出发、往高处还是低处走」。
 */
const props = defineProps<{ value: 'flat' | 'rise' | 'fall' | 'risefall'; flying?: boolean }>()

const labels = {
  flat: '平',
  rise: '升',
  fall: '降',
  risefall: '降再升',
} as const

const paths = {
  flat: 'M14 32h72',
  rise: 'M14 46c22-2 44-16 72-28',
  fall: 'M14 18c22 2 44 16 72 28',
  risefall: 'M14 18 50 46 86 18',
} as const

/** 起点、终点与行进方向（度；0 为向右，负为向上）。 */
const marks = {
  flat: { sx: 14, sy: 32, ex: 86, ey: 32, deg: 0 },
  rise: { sx: 14, sy: 46, ex: 86, ey: 18, deg: -38 },
  fall: { sx: 14, sy: 18, ex: 86, ey: 46, deg: 38 },
  risefall: { sx: 14, sy: 18, ex: 86, ey: 18, deg: -52 },
} as const

const mark = computed(() => marks[props.value])
</script>
<template>
  <svg
    class="route-shape"
    viewBox="0 0 100 64"
    role="img"
    :aria-label="'四声轨迹 ' + labels[value]"
  >
    <g v-if="flying" class="demo-gull" :style="{
      '--start-x': mark.sx + 'px', '--start-y': (mark.sy - 5) + 'px',
      '--end-x': mark.ex + 'px', '--end-y': (mark.ey - 5) + 'px',
    }">
      <path d="M-10 -4 Q-4 -7 0 0 Q4 -8 10 -6" fill="none" stroke="#14343f" stroke-width="3" stroke-linecap="round"/>
    </g>
    <path class="route-trail" :d="paths[value]" />
    <g :transform="`translate(${mark.sx} ${mark.sy}) rotate(${mark.deg})`">
      <path class="route-boat-hull" d="M-9 3h18l-4 6h-10z" />
      <path class="route-boat-mast" d="M0 3v-13" />
      <path class="route-boat-sail" d="M1-9 9 1H1z" />
    </g>
    <g :transform="`translate(${mark.ex} ${mark.ey}) rotate(${mark.deg})`">
      <path class="route-head" d="M-10-8 2 0-10 8z" />
    </g>
  </svg>
</template>

<style scoped>
.demo-gull { animation: route-flight 0.8s ease-in-out both; }
@keyframes route-flight {
  from { transform: translate(var(--start-x), var(--start-y)); }
  to { transform: translate(var(--end-x), var(--end-y)); }
}
@media (prefers-reduced-motion: reduce) {
  .demo-gull { animation-timing-function: steps(1, end); }
}
</style>
