<script setup lang="ts">
/**
 * 灯塔城选项的图形。同一道题的两幅图必须同画幅、同风格，
 * 因此手指系列用同一只手参数化绘制，刺与叶也用同一套线条风格。
 */
import { computed } from 'vue'

const props = defineProps<{ value: string }>()

/** 伸出的手指数：1 / 4 / 5。 */
const fingers = computed(() => {
  if (props.value === '一根手指') return 1
  if (props.value === '四根手指') return 4
  if (props.value === '五根手指') return 5
  return 0
})

/** 每根手指的 x 位置与高度；1 指时用中指，4 指时收起拇指。 */
const digits = computed(() => {
  const all = [
    { x: 22, h: 40, tilt: -16 },
    { x: 42, h: 56, tilt: -6 },
    { x: 62, h: 62, tilt: 0 },
    { x: 82, h: 56, tilt: 6 },
    { x: 102, h: 40, tilt: 16 },
  ]
  if (fingers.value === 1) return [all[2]!]
  if (fingers.value === 4) return all.slice(1)
  return all
})

const beads = computed(() =>
  props.value === '十颗珠子' ? 10 : props.value === '一颗珠子' ? 1 : 0,
)

const shape = computed(() => {
  if (props.value === '圆形') return 'circle'
  if (props.value === '方形') return 'square'
  if (props.value === '三角形') return 'triangle'
  return ''
})

const swatch = computed(() => {
  if (props.value === '紫色色块') return '#8e51a0'
  if (props.value === '绿色色块') return '#3f9e57'
  return ''
})
</script>

<template>
  <!-- 手指：同一只手，掌型一致，只改伸出的手指 -->
  <svg v-if="fingers" class="option-art" viewBox="0 0 124 110" aria-hidden="true">
    <path class="art-skin" d="M16 66h92v30a12 12 0 0 1-12 12H28a12 12 0 0 1-12-12z" />
    <g v-for="d in digits" :key="d.x">
      <rect
        class="art-skin"
        :x="d.x - 9"
        :y="66 - d.h"
        width="18"
        :height="d.h + 8"
        rx="9"
        :transform="`rotate(${d.tilt} ${d.x} 66)`"
      />
      <ellipse
        class="art-nail"
        :cx="d.x"
        :cy="66 - d.h + 9"
        rx="5"
        ry="4"
        :transform="`rotate(${d.tilt} ${d.x} 66)`"
      />
    </g>
    <path
      v-if="fingers === 5"
      class="art-skin"
      d="M18 74c-14 2-18 14-15 26l15 4z"
    />
  </svg>

  <!-- 刺、叶、花、果：同一套线条风格 -->
  <svg
    v-else-if="
      value === '仙人掌的一根刺' ||
      value === '一片叶' ||
      value === '叶子' ||
      value === '花朵' ||
      value === '果实'
    "
    class="option-art"
    viewBox="0 0 124 110"
    aria-hidden="true"
  >
    <g v-if="value === '仙人掌的一根刺'">
      <path class="art-leaf" d="M30 100V44a32 32 0 0 1 64 0v56z" />
      <path class="art-vein" d="M62 100V36" />
      <path class="art-spine" d="M62 44 46 12M62 44l16-32M62 44V8" />
    </g>
    <g v-else-if="value === '花朵'">
      <circle class="art-petal" cx="62" cy="30" r="18" />
      <circle class="art-petal" cx="90" cy="52" r="18" />
      <circle class="art-petal" cx="78" cy="84" r="18" />
      <circle class="art-petal" cx="46" cy="84" r="18" />
      <circle class="art-petal" cx="34" cy="52" r="18" />
      <circle class="art-core" cx="62" cy="58" r="15" />
    </g>
    <g v-else-if="value === '果实'">
      <circle class="art-fruit" cx="62" cy="64" r="34" />
      <path class="art-vein" d="M62 32V18" />
      <path class="art-leaf" d="M62 24c10-10 22-8 26-2-8 8-18 8-26 2z" />
    </g>
    <g v-else>
      <path class="art-leaf" d="M26 92C26 44 54 18 98 18c0 44-24 74-72 74z" />
      <path class="art-vein" d="M30 88 92 24" />
      <path class="art-vein" d="M52 66h20M64 48h18" />
    </g>
  </svg>

  <!-- 珠子：两行各五颗 -->
  <span v-else-if="beads" class="beads" aria-hidden="true">
    <i v-for="n in beads" :key="n"></i>
  </span>

  <!-- 几何图形：同色实心，视觉面积相近 -->
  <svg v-else-if="shape" class="option-art" viewBox="0 0 124 110" aria-hidden="true">
    <circle v-if="shape === 'circle'" class="art-solid" cx="62" cy="55" r="40" />
    <rect
      v-else-if="shape === 'square'"
      class="art-solid"
      x="25"
      y="18"
      width="74"
      height="74"
      rx="8"
    />
    <path v-else class="art-solid" d="M62 14 106 96H18z" />
  </svg>

  <span
    v-else-if="swatch"
    class="swatch"
    :style="{ background: swatch }"
    aria-hidden="true"
  ></span>
</template>
