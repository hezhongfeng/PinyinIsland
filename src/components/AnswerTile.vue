<script setup lang="ts">
import { computed } from 'vue'
import OptionArt from './OptionArt.vue'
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
}
/** 由 OptionArt 用统一风格绘制的值，不再走照片或 emoji。 */
const drawn = new Set([
  '一根手指',
  '四根手指',
  '五根手指',
  '仙人掌的一根刺',
  '一片叶',
  '叶子',
  '花朵',
  '果实',
  '圆形',
  '方形',
  '三角形',
  '紫色色块',
  '绿色色块',
  '十颗珠子',
  '一颗珠子',
])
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
  花朵: '🌸',
  果实: '🍎',
  云朵: '☁️',
  雨滴: '💧',
  鹰: '🦅',
  星星: '⭐',
  船: '⛵',
  车: '🚗',
}
const tone = computed(() => tones[props.value])
</script>

<template>
  <RouteShape v-if="tone" :value="tone" />
  <OptionArt v-else-if="picture && drawn.has(value)" :value="value" />
  <img
    v-else-if="picture && pictures[value]"
    class="picture-option"
    :src="'/pictures/' + pictures[value] + '.jpg'"
    :alt="value"
    width="120"
    height="120"
    loading="lazy"
  />
  <span v-else-if="picture" class="pictogram">{{ glyphs[value] ?? '❓' }}</span>
  <span v-else class="pinyin">{{ value }}</span>
</template>
