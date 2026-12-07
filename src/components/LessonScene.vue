<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lesson } from '@/data/course'
import { finishArt, islandArt, nightArt } from '@/data/art'
import AppIcon from './AppIcon.vue'
import AnswerTile from './AnswerTile.vue'
import IslandStage from './IslandStage.vue'
import NightArt from './NightArt.vue'
import RouteShape from './RouteShape.vue'

const props = defineProps<{
  lesson: Lesson
  rewardPicture?: string
  reward: string
  routeShape?: string
  step: number
  total: number
  showProgress: boolean
  sign?: boolean
  celebrate?: boolean
  /** 靠岸：全部槽位点亮，整屏换成庆祝画面。 */
  finished?: boolean
  /** 岛 3 船身韵母、岛 5 路牌拼音。 */
  hull?: string
  /** 岛 5 路牌上显示的音节。 */
  signText?: string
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
/** 终章用夜航场景：每答对一块路牌照亮一段航道。 */
const finale = computed(() => props.lesson.id === '5-9')
/** 靠岸时所有槽位都亮：最后一题答对后 step 不再递增。 */
const lit = computed(() => (props.finished ? props.total : props.step))
/** 图片加载失败时退化为纯色底，不出现破图。 */
const broken = ref(false)
</script>

<template>
  <div class="scene" :class="{ celebrate, finale }">
    <img
      v-if="!broken && finished"
      class="scene-bg"
      :src="finishArt"
      alt=""
      width="576"
      height="900"
      @error="broken = true"
    />
    <img
      v-else-if="!broken"
      class="scene-bg"
      :src="finale ? nightArt : islandArt(lesson.island)"
      alt=""
      width="576"
      height="432"
      loading="lazy"
      @error="broken = true"
    />
    <NightArt v-if="finale" :step="lit" :total="total" />
    <IslandStage
      v-else-if="!finished"
      :lesson="lesson"
      :step="lit"
      :total="total"
      :celebrate="celebrate"
      :hull="hull"
    />
    <button
      v-if="sign"
      type="button"
      class="sign"
      aria-label="听路牌"
      @click="$emit('hint')"
    >
      <AppIcon v-if="lesson.island === 4" name="letter" />
      <b v-if="signText" class="pinyin sign-text">{{ signText }}</b>
      <AppIcon v-else name="sign" />
    </button>
    <div v-if="reward" class="reward-bubble">
      <AppIcon name="spark" />
      <b class="pinyin">{{ reward }}</b>
      <RouteShape v-if="tone" :value="tone" :flying="lesson.id === '2-1'" />
      <AnswerTile v-if="rewardPicture" :value="rewardPicture" :picture="true" />
    </div>
  </div>
</template>
