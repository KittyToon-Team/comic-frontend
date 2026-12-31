import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style.css'
import App from './App.vue'
import router from './router'
import ClassicIcon from './components/common/ClassicIcon.vue'

const app = createApp(App)
app.component('ClassicIcon', ClassicIcon)
app.use(createPinia()).use(router).mount('#app')
