<script setup lang="ts">
import AppIcon from './AppIcon.vue'

withDefaults(
  defineProps<{
    label: string
    /** 按钮上可见的汉字短词（2–4 字）；不传则只显示图标。 */
    text?: string
    icon?: string
    size?: 'md' | 'lg' | 'xl'
    tone?: 'sun' | 'sea' | 'card'
    /** 正在播报：静态可辨，不占用「需要你点」的语义。 */
    playing?: boolean
    /** 需要用户点它：正常模式脉冲，减少动态下保留静态描边与角标。 */
    attention?: boolean
  }>(),
  { size: 'lg', tone: 'sun' },
)
defineEmits<{ click: [] }>()
</script>
<template>
  <button
    type="button"
    class="gbtn"
    :class="[
      `gbtn-${size}`,
      `gbtn-${tone}`,
      { 'is-playing': playing, 'is-attention': attention },
    ]"
    :aria-label="label"
    @click="$emit('click')"
  >
    <span class="gbtn-face">
      <slot><AppIcon v-if="icon" :name="icon" /></slot>
      <span v-if="attention" class="gbtn-badge" aria-hidden="true"></span>
    </span>
    <span v-if="text" class="gbtn-text" aria-hidden="true">{{ text }}</span>
  </button>
</template>
