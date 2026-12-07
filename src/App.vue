<script setup lang="ts">
import { RouterLink, RouterView, useRoute } from 'vue-router'
import './assets/main.css'
const route = useRoute()
</script>

<template>
  <header class="masthead">
    <div class="mast-inner">
      <RouterLink class="brand" to="/"
        ><img src="/island-6.jpg" alt="" /><strong>拼音岛</strong></RouterLink
      >
      <RouterLink v-if="route.name !== 'parent'" class="utility" to="/parent"
        ><span aria-hidden="true">⚙</span> 家长中心</RouterLink
      >
      <RouterLink v-else class="utility" to="/">回海图</RouterLink>
    </div>
  </header>
  <RouterView />
</template>
