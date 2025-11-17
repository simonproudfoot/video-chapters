import { createApp } from 'vue'
import App from './App.vue'
import VideoChapters from '../src/VideoChapters.vue'

const app = createApp(App)
app.component('VideoChapters', VideoChapters)
app.mount('#app')

