<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  /** 已完成的岛号。 */
  done: number[]
  /** 当前要去的岛号；0 表示已到家。 */
  current: number
}>()

const islands = [1, 2, 3, 4, 5]

/** 航线走之字形，五座岛分布在海图上（避开右上角的太阳）。 */
const spots = [
  { x: 56, y: 170 },
  { x: 152, y: 136 },
  { x: 246, y: 174 },
  { x: 198, y: 92 },
  { x: 88, y: 60 },
]

const route = computed(() =>
  spots.map((s, i) => `${i === 0 ? 'M' : 'L'}${s.x} ${s.y}`).join(' '),
)

const boat = computed(() => {
  const index = props.current ? props.current - 1 : spots.length - 1
  return spots[index]!
})

const home = computed(() => props.current === 0)
</script>

<template>
  <svg
    class="chart"
    viewBox="0 0 300 220"
    preserveAspectRatio="xMidYMid meet"
    aria-hidden="true"
  >
    <!-- 航线 -->
    <path class="chart-route" :d="route" />
    <path
      v-if="home"
      class="chart-route chart-route-done"
      :d="route"
    />

    <!-- 五座岛：已完成的点亮，当前的高亮 -->
    <g v-for="(spot, i) in spots" :key="i" :transform="`translate(${spot.x} ${spot.y})`">
      <ellipse
        class="chart-island"
        :class="{
          done: done.includes(i + 1),
          now: current === i + 1,
        }"
        cx="0"
        cy="0"
        rx="30"
        ry="19"
      />
      <path
        v-if="done.includes(i + 1)"
        class="chart-lamp"
        d="M-6 4v-13h12v13z"
      />
    </g>

    <!-- 船：停在当前岛下方的海面上，到家后停在终点 -->
    <g
      class="chart-boat"
      :transform="`translate(${boat.x} ${boat.y + 30})`"
    >
      <path d="M-13 0h26l-5 9h-16z" />
      <path d="M0 0v-18" />
      <path d="M0-17 10-3H0z" />
    </g>

    <!-- 到家：终点亮起家门 -->
    <g v-if="home" :transform="`translate(${spots[4]!.x} ${spots[4]!.y - 30})`">
      <path class="chart-home" d="M-14 12V-2l14-11 14 11v14z" />
      <rect class="chart-door" x="-5" y="2" width="10" height="10" rx="2" />
    </g>
  </svg>
</template>
