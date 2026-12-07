<script setup lang="ts">
import { computed } from 'vue'
import type { Lesson } from '@/data/course'
const props = defineProps<{
  lesson: Lesson
  reward: string
  routeShape?: string
  step: number
  total: number
  showProgress: boolean
}>()
const prop = computed(
  () => ['', '🏮', '🕊️', '⛵', '✉️', '✦'][props.lesson.island],
)
</script>
<template>
  <div class="scene" :class="{ awarded: reward }">
    <img :src="'/island-' + lesson.island + '.jpg'" alt="" />
    <div
      v-if="reward"
      class="scene-reward"
      :class="'scene-reward-' + lesson.island"
    >
      <span>{{ prop }}</span
      ><b>{{ reward }}</b
      ><i v-if="lesson.island === 2">{{ routeShape }}</i>
    </div>
    <span
      v-if="showProgress"
      class="buoys"
      :aria-label="'第 ' + (step + 1) + ' 题'"
      ><i v-for="n in total" :key="n" :class="{ lit: n <= step + 1 }"></i
    ></span>
  </div>
</template>
