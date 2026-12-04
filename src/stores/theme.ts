import { defineStore } from 'pinia'
import { ref } from 'vue'

const CLE_MODE_SOMBRE = 'dealio-mode-sombre'

export const useThemeStore = defineStore('theme', () => {
  const modeSombre = ref(localStorage.getItem(CLE_MODE_SOMBRE) === 'true')

  function appliquerMode(): void {
    document.documentElement.classList.toggle('ion-palette-dark', modeSombre.value)
    document.documentElement.style.colorScheme = modeSombre.value ? 'dark' : 'light'
  }

  function initialiser(): void {
    appliquerMode()
  }

  function definirModeSombre(active: boolean): void {
    modeSombre.value = active
    localStorage.setItem(CLE_MODE_SOMBRE, String(active))
    appliquerMode()
  }

  return { modeSombre, initialiser, definirModeSombre }
})