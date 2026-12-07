<script setup lang="ts">
import { computed } from 'vue'
import { turtleArt, type TurtleMood } from '@/data/art'
import AppIcon from './AppIcon.vue'

const props = withDefaults(
  defineProps<{ mood?: string; hold?: number }>(),
  { mood: 'idle', hold: 0 },
)

/** `point-home` 与 `point` 共用同一张指向图，区别只在气泡里的图标。 */
const art = computed(
  () => turtleArt[(props.mood === 'point-home' ? 'point' : props.mood) as TurtleMood] ?? turtleArt.idle,
)
const bubble = computed(() =>
  props.mood === 'point-home' ? 'home' : props.mood === 'point' ? 'point' : '',
)
</script>
<template>
  <div
    class="turtle"
    :class="['mood-' + mood, { holding: hold > 0 }]"
    :style="{ '--hold': hold }"
  >
    <span class="hold-ring" aria-hidden="true"></span>
    <span class="turtle-badge">
      <img
        class="turtle-art"
        :src="art"
        alt=""
        width="224"
        height="224"
      />
    </span>
    <span v-if="bubble" class="turtle-bubble" aria-hidden="true">
      <AppIcon :name="bubble" />
    </span>
  </div>
</template>
