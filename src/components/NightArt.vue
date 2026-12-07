<script setup lang="ts">
/**
 * 终章夜航：每读对一块路牌就照亮一段航道，
 * 第三束灯光落在家门，海龟上岸。
 */
import { computed } from 'vue'

const props = defineProps<{ step: number; total: number }>()

/** 三段航道，从左下走向右上方的家门。 */
const legs = [
  { d: 'M18 168c30-6 52 6 78 0', lamp: { x: 18, y: 168 } },
  { d: 'M96 168c30-22 52-30 78-42', lamp: { x: 96, y: 168 } },
  { d: 'M174 126c26-16 44-26 64-44', lamp: { x: 174, y: 126 } },
]

const home = { x: 252, y: 62 }

const allLit = computed(() => props.step >= props.total)
</script>

<template>
  <svg
    class="night-art"
    viewBox="0 0 300 200"
    preserveAspectRatio="xMidYMax meet"
    aria-hidden="true"
  >
    <!-- 夜空与海面 -->
    <rect class="night-sky" x="0" y="0" width="300" height="200" />
    <path class="night-sea" d="M0 176c25-10 50 10 75 0s50 10 75 0 50 10 75 0 50 10 75 0v24H0z" />

    <!-- 航道：答对一段亮一段 -->
    <path
      v-for="(leg, i) in legs"
      :key="leg.d"
      class="night-leg"
      :class="{ lit: i < step }"
      :d="leg.d"
    />
    <circle
      v-for="(leg, i) in legs"
      :key="`lamp-${leg.lamp.x}`"
      class="night-lamp"
      :class="{ lit: i < step }"
      :cx="leg.lamp.x"
      :cy="leg.lamp.y - 12"
      r="8"
    />

    <!-- 家门：第三束灯光落下后亮起 -->
    <g :transform="`translate(${home.x} ${home.y})`">
      <path
        v-if="allLit"
        class="night-beam"
        d="M-150 96 0 0"
      />
      <path class="night-house" d="M-22 20V-4l22-17 22 17v24z" />
      <rect
        class="night-door"
        :class="{ lit: allLit }"
        x="-8"
        y="4"
        width="16"
        height="16"
        rx="3"
      />
    </g>
  </svg>
</template>
