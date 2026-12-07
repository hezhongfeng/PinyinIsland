<script setup lang="ts">
withDefaults(
  defineProps<{ mood?: string; hold?: number }>(),
  { mood: 'idle', hold: 0 },
)
</script>
<template>
  <div
    class="turtle"
    :class="['mood-' + mood, { holding: hold > 0 }]"
    :style="{ '--hold': hold }"
  >
    <span class="hold-ring" aria-hidden="true"></span>
    <svg viewBox="0 0 156 122" aria-hidden="true">
      <ellipse class="flipper" cx="36" cy="88" rx="13" ry="7" transform="rotate(24 36 88)" />
      <ellipse class="flipper" cx="90" cy="92" rx="13" ry="7" transform="rotate(-24 90 92)" />
      <path class="tail" d="M28 68 10 72l12 10z" />
      <ellipse class="shell" cx="62" cy="64" rx="35" ry="27" />
      <ellipse class="shell-inner" cx="62" cy="64" rx="21" ry="15" />
      <circle class="head" cx="106" cy="47" r="18" />
      <g v-if="mood === 'point-home' || mood === 'point'" class="arm">
        <ellipse class="flipper" cx="122" cy="72" rx="12" ry="6" transform="rotate(-46 122 72)" />
      </g>
      <g v-if="mood === 'happy'">
        <path class="line" d="M98 42q4-5 8 0" />
        <path class="line" d="M110 42q4-5 8 0" />
        <path class="line" d="M99 53q7 7 14 0" />
      </g>
      <g v-else-if="mood === 'deaf'">
        <path class="line" d="M97 41h8" />
        <path class="line" d="M109 41h8" />
        <path class="line" d="M101 54h10" />
      </g>
      <g v-else>
        <circle class="pupil" cx="101" cy="42" r="3" />
        <circle class="pupil" cx="113" cy="42" r="3" />
        <ellipse v-if="mood === 'talk'" class="mouth" cx="106" cy="54" rx="5" ry="5" />
        <path v-else class="line" d="M101 53q5 3 10 0" />
      </g>
      <g v-if="mood === 'point-home'" class="bubble">
        <circle class="bubble-dot" cx="132" cy="16" r="13" />
        <path class="line" d="M126 16 132 11l6 5v7h-12z" />
      </g>
      <g v-else-if="mood === 'point'" class="bubble">
        <circle class="bubble-dot" cx="132" cy="16" r="13" />
        <path class="line" d="M132 22V11" />
        <path class="line" d="m127.5 15.5 4.5 5 4.5-5" />
      </g>
    </svg>
  </div>
</template>
