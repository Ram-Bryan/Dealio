import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { IonicVue } from '@ionic/vue'
import { defineCustomElements } from '@ionic/pwa-elements/loader'

import App from './App.vue'
import router from './router/index'

/* Ionic core CSS */
import '@ionic/vue/css/core.css'
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'
import '@ionic/vue/css/padding.css'
import '@ionic/vue/css/flex-utils.css'
import '@ionic/vue/css/display.css'

/* Thème */
import './theme/variables.css'
import './theme/global.css'

const app = createApp(App).use(IonicVue).use(createPinia()).use(router)

// Active la caméra dans le navigateur (dev). Sans effet sur Android natif.
defineCustomElements(window)

router.isReady().then(() => app.mount('#app'))
