<script setup lang="ts">
/**
 * 各岛专属的进度道具，叠在场景插画之上（透明背景）。
 * 岛 1 三座小灯塔、岛 2 三段航迹与海鸥、岛 3 三面帆与船身、
 * 岛 4 三封信与码头、岛 5 三扇窗与塔楼。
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
    <!-- 岛 1 贝壳湾：三座小灯塔，答对点亮灯室 -->
    <g v-if="lesson.island === 1">
      <g v-for="i in slots" :key="i" :transform="`translate(${50 + i * 100} 0)`">
        <path class="art-post" d="M-11 150-8 96h16l3 54z" />
        <path class="art-post" d="M-13 96h26v5h-26z" />
        <path class="art-post" d="M-12 78 0 65l12 13z" />
        <rect
          class="art-lamp"
          :class="{ lit: i < step }"
          x="-8"
          y="78"
          width="16"
          height="18"
          rx="3"
        />
        <path
          v-if="i < step"
          class="art-ray"
          d="M0 60v-10M-19 68l-8-8M19 68l8-8"
        />
      </g>
    </g>

    <!-- 岛 2 海浪岛：三段航迹与浮标，答对亮一段，海鸥飞过 -->
    <g v-else-if="lesson.island === 2">
      <g v-for="i in slots" :key="i">
        <path
          class="art-track"
          :class="{ lit: i < step }"
          :d="`M${28 + i * 88} 132c22-22 44 22 66 0`"
        />
        <g :transform="`translate(${28 + i * 88} 132)`">
          <path class="art-buoy" :class="{ lit: i < step }" d="M-7 0h14l-3 10h-8z" />
          <path class="art-post" d="M0 0v-12" />
          <path class="art-flag" :class="{ lit: i < step }" d="M0-12l9 4-9 4z" />
        </g>
      </g>
      <g class="art-gull" :transform="`translate(${20 + Math.min(step, total) * 88} 84)`">
        <path class="art-gull-wing" d="M-18 6C-9-7 0-2 0 4 0-2 9-7 18 6" />
        <circle class="art-gull-body" cx="0" cy="8" r="6" />
        <path class="art-gull-beak" d="M6 8l6 2-6 2z" />
      </g>
    </g>

    <!-- 岛 3 风帆港：船身写韵母，三面帆逐面升起 -->
    <g v-else-if="lesson.island === 3">
      <path class="art-wave" d="M0 172c25-12 50 12 75 0s50 12 75 0 50 12 75 0 50 12 75 0" />
      <path class="art-hull" d="M56 148h188l-24 30H80z" />
      <path class="art-post" d="M150 148V36" />
      <path class="art-flag" d="M150 36l16 6-16 6z" />
      <text v-if="hull" class="art-hull-text" x="150" y="172" text-anchor="middle">
        {{ hull }}
      </text>
      <g v-for="i in slots" :key="i" :transform="`translate(${94 + i * 56} 0)`">
        <path
          class="art-sail"
          :class="{ lit: i < step }"
          d="M0 142V72c20 12 28 34 28 70z"
        />
      </g>
    </g>

    <!-- 岛 4 回声群岛：三封信依次投进码头 -->
    <g v-else-if="lesson.island === 4">
      <path class="art-pier" d="M14 156h272v10H14z" />
      <path class="art-post" d="M24 166v18M150 166v18M276 166v18" />
      <g v-for="i in slots" :key="i" :transform="`translate(${58 + i * 92} 0)`">
        <path class="art-post" d="M0 156v-44" />
        <path class="art-post" d="M-24 112h48v8h-48z" />
        <g :class="{ lit: i < step }" class="art-letter">
          <rect x="-19" y="84" width="38" height="26" rx="4" />
          <path class="art-letter-flap" d="M-19 86 0 100l19-14" />
          <circle class="art-letter-seal" cx="0" cy="100" r="4" />
        </g>
      </g>
    </g>

    <!-- 岛 5 灯塔城：三扇窗依次亮起 -->
    <g v-else>
      <path class="art-tower" d="M96 164V84h108v80z" />
      <path class="art-tower" d="M86 84h128l-20-20H106z" />
      <path class="art-tower" d="M138 164v-26h24v26z" />
      <g v-for="i in slots" :key="i">
        <rect
          class="art-window"
          :class="{ lit: i < step }"
          :x="106 + i * 32"
          y="98"
          width="24"
          height="30"
          rx="12"
        />
      </g>
    </g>
  </svg>
</template>
