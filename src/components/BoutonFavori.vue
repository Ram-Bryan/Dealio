<template>
  <button
    type="button"
    class="fav"
    :class="{ 'fav--active': favori }"
    :aria-label="favori ? 'Retirer des favoris' : 'Ajouter aux favoris'"
    :aria-pressed="favori"
    @click.stop="basculer"
  >
    <span class="fav__ripple" ref="rippleHost" aria-hidden="true" />

    <ion-icon
      :icon="favori ? heart : heartOutline"
      class="fav__icon"
      aria-hidden="true"
    />

    <!-- Confettis (uniquement à l'activation) -->
    <span
      v-if="pulse"
      class="fav__particles"
      aria-hidden="true"
    >
      <span v-for="n in 6" :key="n" :class="`fav__particle fav__particle--${n}`" />
    </span>
  </button>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { IonIcon } from '@ionic/vue'
import { heart, heartOutline } from 'ionicons/icons'
import type { Periodicite } from '@/constants/periodicites'
import { useAuthStore } from '@/stores/auth'
import { useFavorisStore } from '@/stores/favoris'

const props = defineProps<{
  annonceId: string
  titre: string
  prix: number
  periodicite?: Periodicite
  villeNom: string
  miniature?: string
}>()

const auth = useAuthStore()
const favoris = useFavorisStore()
const router = useRouter()

const favori = computed(() => Boolean(favoris.etats[props.annonceId]))

const pulse = ref(false)
const rippleHost = ref<HTMLElement | null>(null)

watch(favori, (next, prev) => {
  if (next && !prev) {
    pulse.value = true
    window.setTimeout(() => {
      pulse.value = false
    }, 700)
  }
})

async function synchroniser() {
  await auth.attendreSession()
  if (auth.estConnecte) await favoris.synchroniserAnnonce(props.annonceId)
  else favoris.etats[props.annonceId] = false
}

void synchroniser()
watch(() => props.annonceId, synchroniser)
watch(() => auth.estConnecte, synchroniser)

async function basculer(event: MouseEvent) {
  spawnRipple(event)

  await auth.attendreSession()
  if (!auth.estConnecte) {
    await router.push('/connexion')
    return
  }

  await favoris.basculer({
    annonceId: props.annonceId,
    titre: props.titre,
    prix: props.prix,
    periodicite: props.periodicite,
    villeNom: props.villeNom,
    miniature: props.miniature,
  })
}

function spawnRipple(event: MouseEvent) {
  const host = rippleHost.value
  if (!host) return
  const rect = host.getBoundingClientRect()
  const size = Math.max(rect.width, rect.height) * 2
  const x = event.clientX - rect.left - size / 2
  const y = event.clientY - rect.top - size / 2

  const ripple = document.createElement('span')
  ripple.className = 'fav__ripple-dot'
  ripple.style.width = `${size}px`
  ripple.style.height = `${size}px`
  ripple.style.left = `${x}px`
  ripple.style.top = `${y}px`
  host.appendChild(ripple)

  window.setTimeout(() => ripple.remove(), 600)
}
</script>

<style scoped>
.fav {
  position: relative;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: color-mix(in srgb, var(--md-surface-container-lowest) 92%, transparent);
  color: var(--md-on-surface-variant);
  cursor: pointer;
  overflow: hidden;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: var(--app-elevation-1);
  -webkit-tap-highlight-color: transparent;
  transition:
    background var(--duration-short) var(--ease-standard),
    color var(--duration-short) var(--ease-standard),
    transform var(--duration-short) var(--ease-emphasized),
    box-shadow var(--duration-medium) var(--ease-standard);
}

.fav:hover {
  background: var(--md-surface-container-lowest);
  box-shadow: var(--app-elevation-2);
}

.fav:active {
  transform: scale(0.9);
}

.fav--active {
  color: var(--md-error);
}

.fav__icon {
  font-size: 22px;
  transition: color var(--duration-short) var(--ease-standard);
  position: relative;
  z-index: 1;
}

.fav--active .fav__icon {
  animation: m3-heart-pop var(--duration-emphasized) var(--ease-emphasized);
}

/* ═════════ RIPPLE ═════════ */
.fav__ripple {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 50%;
  pointer-events: none;
  z-index: 0;
}

:deep(.fav__ripple-dot) {
  position: absolute;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.28;
  transform: scale(0);
  animation: favRipple 550ms var(--ease-standard) forwards;
  pointer-events: none;
}
@keyframes favRipple {
  to {
    transform: scale(1);
    opacity: 0;
  }
}

/* ═════════ CONFETTIS ═════════ */
.fav__particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
}

.fav__particle {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--md-error);
  transform: translate(-50%, -50%);
  animation: favConfetti 600ms var(--ease-emphasized) forwards;
}

.fav__particle--1 { --tx:  16px; --ty: -16px; background: var(--md-error); }
.fav__particle--2 { --tx: -16px; --ty: -16px; background: var(--md-tertiary); }
.fav__particle--3 { --tx:  20px; --ty:   4px; background: var(--md-error); }
.fav__particle--4 { --tx: -20px; --ty:   4px; background: var(--md-tertiary); }
.fav__particle--5 { --tx:  10px; --ty:  16px; background: var(--md-error); }
.fav__particle--6 { --tx: -10px; --ty:  16px; background: var(--md-tertiary); }

@keyframes favConfetti {
  0% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 1;
  }
  100% {
    transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(0);
    opacity: 0;
  }
}
</style>