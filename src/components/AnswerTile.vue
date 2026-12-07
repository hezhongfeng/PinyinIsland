<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ value: string; picture: boolean }>()
const glyphs: Record<string, string> = {
  马: '🐎',
  鹿: '🦌',
  包: '👜',
  杯: '☕',
  鱼: '🐟',
  纸: '📄',
  尺: '📏',
  吃饭: '🍚🥢',
  洗手: '🧼👐',
  太阳: '☀️',
  月亮: '🌙',
  狮子: '🦁',
  仙人掌的一根刺: '🌵',
  一片叶: '🍃',
  叶子: '🍃',
  花朵: '🌸',
  果实: '🍎',
  盖印章: '🔖',
  撕纸: '📄✂️',
  云朵: '☁️',
  雨滴: '💧',
  鹰: '🦅',
  星星: '⭐',
  船: '⛵',
  车: '🚗',
  一根手指: '☝️',
  五根手指: '🖐️',
  四根手指: '四',
  圆形: '●',
  方形: '■',
  三角形: '▲',
  平: '⟶',
  升: '↗',
  降: '↘',
  降再升: '﹀',
}
const pictures: Record<string, string> = {
  吃饭: 'eat',
  洗手: 'wash',
  盖印章: 'stamp',
  撕纸: 'tear',
  仙人掌的一根刺: 'spine',
  四根手指: 'four',
}
const art = computed(() => glyphs[props.value] ?? props.value)
</script>
<template>
  <img
    v-if="picture && pictures[value]"
    class="picture-option"
    :src="'/pictures/' + pictures[value] + '.jpg'"
    :alt="value"
  />
  <span v-else-if="value.includes('珠子')" class="beads"
    ><i v-for="n in value === '十颗珠子' ? 10 : 1" :key="n"></i
  ></span>
  <span
    v-else-if="value.includes('色块')"
    class="swatch"
    :style="{ background: value.startsWith('紫') ? '#8e51a0' : '#548455' }"
  ></span>
  <span v-else :class="{ pinyin: !picture, pictogram: picture }">{{
    art
  }}</span>
</template>
