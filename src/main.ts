import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'
import clickOutside from './directives/click-outside'
import './assets/main.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

// Directives globales
app.directive('click-outside', clickOutside)

app.mount('#app')
