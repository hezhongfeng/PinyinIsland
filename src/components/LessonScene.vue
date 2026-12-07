<script setup lang="ts">
import { computed } from 'vue'
import type { Lesson } from '@/data/course'
import AppIcon from './AppIcon.vue'
import RouteShape from './RouteShape.vue'
import VoyageTrack from './VoyageTrack.vue'

const props = defineProps<{
  lesson: Lesson
  reward: string
  routeShape?: string
  step: number
  total: number
  showProgress: boolean
  sign?: boolean
  celebrate?: boolean
}>()
defineEmits<{ hint: [] }>()

const tones: Record<string, 'flat' | 'rise' | 'fall' | 'risefall'> = {
  平: 'flat',
  升: 'rise',
  降: 'fall',
  降再升: 'risefall',
}
const tone = computed(() =>
  props.routeShape ? tones[props.routeShape] : undefined,
)
</script>
<template>
  <div class="scene" :class="{ celebrate }">
    <img
      class="scene-bg"
      :src="'/island-' + lesson.island + '.jpg'"
      alt=""
      width="512"
      height="512"
    />
    <VoyageTrack v-if="showProgress" :step="step" :total="total" />
    <button
      v-if="sign"
      type="button"
      class="sign"
      aria-label="听路牌"
      @click="$emit('hint')"
    >
      <AppIcon name="sign" />
    </button>
    <div v-if="reward" class="reward-bubble">
      <AppIcon name="spark" />
      <b class="pinyin">{{ reward }}</b>
      <RouteShape v-if="tone" :value="tone" />
    </div>
  </div>
</template>
