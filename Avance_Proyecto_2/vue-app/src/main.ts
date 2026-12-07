import { createApp } from 'vue'
import './style.css'
// @ts-ignore Vue SFC typing may not be configured in this project.
import App from './App.vue'
import router from './router'

createApp(App).use(router).mount('#app')