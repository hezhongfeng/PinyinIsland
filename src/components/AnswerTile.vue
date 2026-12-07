<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { drawnOptions, optionArt } from '@/data/art'
import OptionArt from './OptionArt.vue'
import RouteShape from './RouteShape.vue'

const props = defineProps<{ value: string; picture: boolean }>()

const tones: Record<string, 'flat' | 'rise' | 'fall' | 'risefall'> = {
  平: 'flat',
  升: 'rise',
  降: 'fall',
  降再升: 'risefall',
}
const tone = computed(() => tones[props.value])
const src = computed(() => (props.picture ? optionArt(props.value) : undefined))
const broken = ref(false)
const missing = computed(
  () =>
    props.picture && !tone.value && !drawnOptions.has(props.value) && !src.value,
)

watchEffect(() => {
  if (missing.value) console.warn('缺少选项图形：', props.value)
})
</script>

<template>
  <RouteShape v-if="tone" :value="tone" />
  <OptionArt v-else-if="picture && drawnOptions.has(value)" :value="value" />
  <img
    v-else-if="picture && src && !broken"
    class="picture-option"
    :src="src"
    :alt="value"
    width="200"
    height="200"
    loading="lazy"
    @error="broken = true"
  />
  <span v-else-if="picture" class="option-fallback" aria-hidden="true"></span>
  <span v-else class="pinyin">{{ value }}</span>
</template>
