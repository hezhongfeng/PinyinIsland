<script setup lang="ts">
import AppIcon from './AppIcon.vue'

withDefaults(
  defineProps<{
    label: string
    icon?: string
    size?: 'md' | 'lg' | 'xl'
    tone?: 'sun' | 'sea' | 'card'
    pulse?: boolean
  }>(),
  { size: 'lg', tone: 'sun' },
)
defineEmits<{ click: [] }>()
</script>
<template>
  <button
    type="button"
    class="gbtn"
    :class="[`gbtn-${size}`, `gbtn-${tone}`, { pulse }]"
    :aria-label="label"
    @click="$emit('click')"
  >
    <slot><AppIcon v-if="icon" :name="icon" /></slot>
  </button>
</template>
