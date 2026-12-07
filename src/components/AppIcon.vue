<script setup lang="ts">
defineProps<{ name: string }>()
</script>
<template>
  <svg
    class="icon"
    :class="{ filled: name === 'play' }"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <g v-if="name === 'play'"><path d="M8.6 5.2v13.6L19.4 12z" /></g>
    <g v-else-if="name === 'home'">
      <path d="M3.5 11.2 12 4l8.5 7.2" />
      <path d="M6.2 10.2V20h11.6v-9.8" />
      <path d="M10 20v-4.6h4V20" />
    </g>
    <g v-else-if="name === 'arrow'">
      <path d="M4 12h15" />
      <path d="m13 5.5 6.5 6.5L13 18.5" />
    </g>
    <g v-else-if="name === 'speaker'">
      <path d="M4 9.5v5h3.6L13 19V5L7.6 9.5z" />
      <path d="M16.5 9a4.2 4.2 0 0 1 0 6" />
      <path d="M19 6.2a8.2 8.2 0 0 1 0 11.6" />
    </g>
    <g v-else-if="name === 'letter'">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="m3 6 9 7 9-7" />
    </g>
    <g v-else-if="name === 'sign'">
      <path d="M5 3.5h14v8.5H5z" />
      <path d="M12 12v8" />
      <path d="M8.5 20h7" />
      <path d="M8 6.5h8" />
    </g>
    <g v-else-if="name === 'spark'">
      <path d="M12 2.8 14.4 9l6.2 2.4-6.2 2.4L12 20l-2.4-6.2L3.4 11.4 9.6 9z" />
    </g>
    <g v-else-if="name === 'stamp'">
      <path d="M10 3.2h4v3.4h-4z" />
      <path d="M7.6 6.6h8.8l1.1 6.8H6.5z" />
      <path d="M4 13.4h16V19.6H4z" />
    </g>
    <g v-else-if="name === 'check'"><path d="m4 12.5 5 5L20 6" /></g>
    <g v-else-if="name === 'boat'">
      <path d="M4 14h16l-3 6H7z" />
      <path d="M12 14V3.5" />
      <path d="M12 4.2 19 12h-7z" />
    </g>
    <g v-else-if="name === 'lamp'">
      <path d="M12 3a5 5 0 0 1 3 9v3H9v-3a5 5 0 0 1 3-9z" />
      <path d="M9.5 18.5h5" />
      <path d="M10.5 21h3" />
    </g>
    <g v-else-if="name === 'point'">
      <path d="M12 21v-9" />
      <path d="m6.5 15.5 5.5 6 5.5-6" />
      <circle cx="12" cy="8" r="4.5" />
    </g>
    <g v-else-if="name === 'rewind'">
      <path d="M4.5 12a7.5 7.5 0 1 0 2.6-5.7" />
      <path d="M4 4.5v4.6h4.6" />
    </g>
  </svg>
</template>
