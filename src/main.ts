import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { IonicVue } from '@ionic/vue'
import { defineCustomElements } from '@ionic/pwa-elements/loader'
import { useThemeStore } from './stores/theme'
import { initialiserNavigationNotifications } from './services/notificationsSysteme'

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
import '@ionic/vue/css/palettes/dark.class.css'

/* Thème */
import './theme/variables.css'
import './theme/motion.css'       
import './theme/m3-helpers.css'   
import './theme/global.css'

const pinia = createPinia()
useThemeStore(pinia).initialiser()

const app = createApp(App).use(IonicVue).use(pinia).use(router)

// Active la caméra dans le navigateur (dev). Sans effet sur Android natif.
defineCustomElements(window)

router.isReady().then(async () => {
	await initialiserNavigationNotifications(router)
	app.mount('#app')
})
