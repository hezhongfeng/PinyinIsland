<script setup lang="ts">
/**
 * 各岛专属场景物件与进度隐喻。
 * 岛 1 三座灯塔、岛 2 三段航迹与海鸥、岛 3 三面帆与船身、
 * 岛 4 三封信与码头、岛 5 三扇窗与路牌。
 * 进度用「槽位是否点亮」表达，不用小圆点。
 */
import { computed } from 'vue'
import type { Lesson } from '@/data/course'

const props = defineProps<{
  lesson: Lesson
  step: number
  total: number
  /** 当前题答对后的庆祝态。 */
  celebrate?: boolean
  /** 岛 3 船身韵母。 */
  hull?: string
}>()

const slots = computed(() => Array.from({ length: props.total }, (_, i) => i))
</script>

<template>
  <svg
    class="stage-art"
    :class="[`art-${lesson.island}`, { celebrate }]"
    viewBox="0 0 300 200"
    preserveAspectRatio="xMidYMax meet"
    aria-hidden="true"
  >
    <!-- 岛 1 贝壳湾：三座灯塔，答对点亮 -->
    <g v-if="lesson.island === 1">
      <path class="art-sand" d="M0 150h300v50H0z" />
      <g v-for="i in slots" :key="i" :transform="`translate(${50 + i * 100} 0)`">
        <path class="art-post" d="M-9 150V96h18v54z" />
        <path class="art-post" d="M-14 96h28l-6-12h-16z" />
        <circle
          class="art-lamp"
          :class="{ lit: i < step }"
          cx="0"
          cy="76"
          r="13"
        />
        <path v-if="i < step" class="art-ray" d="M0 52v-10M-20 60l-8-8M20 60l8-8" />
      </g>
    </g>

    <!-- 岛 2 海浪岛：三段航迹与海鸥，答对飞过一段 -->
    <g v-else-if="lesson.island === 2">
      <path class="art-wave" d="M0 168c25-14 50 14 75 0s50 14 75 0 50 14 75 0 50 14 75 0" />
      <g v-for="i in slots" :key="i">
        <path
          class="art-track"
          :class="{ lit: i < step }"
          :d="`M${28 + i * 88} 128c22-22 44 22 66 0`"
        />
        <circle
          class="art-buoy"
          :class="{ lit: i < step }"
          :cx="28 + i * 88"
          cy="128"
          r="7"
        />
      </g>
      <g class="art-gull" :transform="`translate(${20 + Math.min(step, total) * 88} 86)`">
        <path class="art-gull-wing" d="M-16 6C-8-6 0-2 0 4 0-2 8-6 16 6" />
        <circle class="art-gull-body" cx="0" cy="8" r="5" />
      </g>
    </g>

    <!-- 岛 3 风帆港：船身写韵母，三面帆逐面升起 -->
    <g v-else-if="lesson.island === 3">
      <path class="art-wave" d="M0 170c25-12 50 12 75 0s50 12 75 0 50 12 75 0 50 12 75 0" />
      <path class="art-hull" d="M60 148h180l-22 30H82z" />
      <path class="art-post" d="M150 148V40" />
      <text v-if="hull" class="art-hull-text" x="150" y="172" text-anchor="middle">
        {{ hull }}
      </text>
      <g v-for="i in slots" :key="i" :transform="`translate(${96 + i * 54} 0)`">
        <path
          class="art-sail"
          :class="{ lit: i < step }"
          d="M0 140V74c18 10 26 30 26 66z"
        />
      </g>
    </g>

    <!-- 岛 4 回声群岛：三封信依次投进码头 -->
    <g v-else-if="lesson.island === 4">
      <path class="art-sand" d="M0 156h300v44H0z" />
      <path class="art-post" d="M20 156v-40h260v40" />
      <g v-for="i in slots" :key="i" :transform="`translate(${58 + i * 92} 0)`">
        <rect class="art-pier" x="-30" y="96" width="60" height="60" rx="8" />
        <g :class="{ lit: i < step }" class="art-letter">
          <rect x="-17" y="108" width="34" height="24" rx="4" />
          <path class="art-letter-flap" d="M-17 110 0 124l17-14" />
        </g>
      </g>
    </g>

    <!-- 岛 5 灯塔城：三扇窗依次亮起 -->
    <g v-else>
      <path class="art-sand" d="M0 160h300v40H0z" />
      <path class="art-tower" d="M78 160V64h144v96z" />
      <path class="art-tower" d="M66 64h168l-22-22H88z" />
      <g v-for="i in slots" :key="i">
        <rect
          class="art-window"
          :class="{ lit: i < step }"
          :x="96 + i * 40"
          y="88"
          width="28"
          height="32"
          rx="7"
        />
      </g>
    </g>
  </svg>
</template>
