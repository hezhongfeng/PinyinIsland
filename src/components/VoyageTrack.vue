<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ step: number; total?: number }>(), {
  total: 3,
})

const lamps = computed(() =>
  Array.from({ length: props.total }, (_, i) =>
    props.total === 1 ? 150 : 60 + (i * 180) / (props.total - 1),
  ),
)
const boatX = computed(() => {
  const index = Math.min(props.step, props.total) - 1
  return index < 0 ? 26 : lamps.value[index]! + 14
})
</script>
<template>
  <svg
    class="track"
    viewBox="0 0 300 78"
    role="img"
    :aria-label="'第 ' + Math.min(step + 1, total) + ' 题，共 ' + total + ' 题'"
  >
    <path
      class="track-wave"
      d="M8 60c26-12 52 12 78 0s52 12 78 0 52 12 78 0"
    />
    <g v-for="(x, i) in lamps" :key="x">
      <path class="track-post" :d="`M${x} 60v-10`" />
      <circle class="track-lamp" :class="{ lit: i < step }" :cx="x" cy="44" r="7" />
    </g>
    <g class="track-boat" :style="{ transform: `translateX(${boatX}px)` }">
      <path d="M-11 58h22l-4 8h-14z" />
      <path d="M0 58V38" />
      <path d="M0 39 9 52H0z" />
    </g>
  </svg>
</template>
