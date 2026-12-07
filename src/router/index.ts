import { createRouter, createWebHashHistory } from 'vue-router'
import HarborView from '@/views/HarborView.vue'
import LessonView from '@/views/LessonView.vue'
import ParentView from '@/views/ParentView.vue'

export default createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'harbor', component: HarborView },
    { path: '/play', name: 'play', component: LessonView },
    { path: '/parent', name: 'parent', component: ParentView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})
