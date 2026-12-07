<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ value: 'flat' | 'rise' | 'fall' | 'risefall' }>()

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

const startY = computed(() => ({ flat: 32, rise: 46, fall: 18, risefall: 18 })[props.value])
</script>
<template>
  <svg
    class="route-shape"
    viewBox="0 0 100 64"
    role="img"
    :aria-label="'四声轨迹 ' + labels[value]"
  >
    <path :d="paths[value]" />
    <circle cx="14" :cy="startY" r="5" />
  </svg>
</template>
