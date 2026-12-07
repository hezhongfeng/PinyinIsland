<script setup lang="ts">
import GraphicButton from './GraphicButton.vue'

withDefaults(
  defineProps<{
    playing?: boolean
    failed?: boolean
    disabled?: boolean
    label?: string
    text?: string
  }>(),
  { label: '再听一次', text: '再听' },
)
defineEmits<{ click: [] }>()
</script>
<template>
  <GraphicButton
    :label="failed ? label + '（声音没有准备好）' : label"
    :text="text"
    icon="speaker"
    size="lg"
    tone="card"
    :playing="playing"
    :attention="failed"
    :class="{ 'speaker-failed': failed }"
    :disabled="disabled"
    @click="$emit('click')"
  />
</template>
