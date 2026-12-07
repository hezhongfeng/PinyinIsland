<script setup lang="ts">
import { computed } from 'vue'
import RouteShape from './RouteShape.vue'

const props = defineProps<{ value: string; picture: boolean }>()

const tones: Record<string, 'flat' | 'rise' | 'fall' | 'risefall'> = {
  平: 'flat',
  升: 'rise',
  降: 'fall',
  降再升: 'risefall',
}
const pictures: Record<string, string> = {
  吃饭: 'eat',
  洗手: 'wash',
  盖印章: 'stamp',
  撕纸: 'tear',
  仙人掌的一根刺: 'spine',
  四根手指: 'four',
}
const glyphs: Record<string, string> = {
  马: '🐎',
  鹿: '🦌',
  包: '👜',
  杯: '☕',
  鱼: '🐟',
  纸: '📄',
  尺: '📏',
  太阳: '☀️',
  月亮: '🌙',
  狮子: '🦁',
  一片叶: '🍃',
  叶子: '🍃',
  花朵: '🌸',
  果实: '🍎',
  云朵: '☁️',
  雨滴: '💧',
  鹰: '🦅',
  星星: '⭐',
  船: '⛵',
  车: '🚗',
  一根手指: '☝️',
  五根手指: '🖐️',
}
const shapes: Record<string, string> = {
  圆形: 'circle',
  方形: 'square',
  三角形: 'triangle',
}
const tone = computed(() => tones[props.value])
const shape = computed(() => shapes[props.value])
const swatch = computed(() => {
  if (props.value === '紫色色块') return '#8e51a0'
  if (props.value === '绿色色块') return '#3f9e57'
  return ''
})
const beads = computed(() =>
  props.value.includes('珠子') ? (props.value === '十颗珠子' ? 10 : 1) : 0,
)
</script>
<template>
  <RouteShape v-if="tone" :value="tone" />
  <img
    v-else-if="picture && pictures[value]"
    class="picture-option"
    :src="'/pictures/' + pictures[value] + '.jpg'"
    :alt="value"
    width="120"
    height="120"
  />
  <span v-else-if="beads" class="beads"
    ><i v-for="n in beads" :key="n"></i
  ></span>
  <span v-else-if="swatch" class="swatch" :style="{ background: swatch }"></span>
  <span v-else-if="shape" class="shape" :class="'shape-' + shape"></span>
  <span v-else-if="picture" class="pictogram">{{ glyphs[value] ?? '❓' }}</span>
  <span v-else class="pinyin">{{ value }}</span>
</template>
