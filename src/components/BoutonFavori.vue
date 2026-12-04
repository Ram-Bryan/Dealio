<template>
  <button
    v-if="variant === 'overlay'"
    type="button"
    class="fav-overlay"
    :class="{ 'fav-overlay--active': favori }"
    :aria-label="favori ? 'Retirer des favoris' : 'Ajouter aux favoris'"
    @click.stop="basculer"
  >
    <ion-icon :icon="favori ? heart : heartOutline" />
  </button>

  <ion-button
    v-else
    fill="clear"
    size="small"
    :color="favori ? 'danger' : 'medium'"
    :aria-label="favori ? 'Retirer des favoris' : 'Ajouter aux favoris'"
    @click.stop="basculer"
  >
    <ion-icon :icon="favori ? heart : heartOutline" />
  </ion-button>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { IonButton, IonIcon } from '@ionic/vue'
import { heart, heartOutline } from 'ionicons/icons'
import type { Periodicite } from '@/constants/periodicites'
import { useAuthStore } from '@/stores/auth'
import { useFavorisStore } from '@/stores/favoris'

const props = withDefaults(defineProps<{
  annonceId: string
  titre: string
  prix: number
  periodicite?: Periodicite
  villeNom: string
  miniature?: string
  variant?: 'overlay' | 'inline'
}>(), { variant: 'overlay' })

const auth = useAuthStore()
const favoris = useFavorisStore()
const router = useRouter()
const favori = computed(() => Boolean(favoris.etats[props.annonceId]))

async function synchroniser() {
  await auth.attendreSession()
  if (auth.estConnecte) await favoris.synchroniserAnnonce(props.annonceId)
  else favoris.etats[props.annonceId] = false
}

void synchroniser()
watch(() => props.annonceId, synchroniser)
watch(() => auth.estConnecte, synchroniser)

async function basculer() {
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
</script>

<style scoped>
.fav-overlay {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.86);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: var(--app-text-secondary);
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.12);
  transition: transform 130ms ease, color 130ms ease;
  -webkit-tap-highlight-color: transparent;
}

.fav-overlay:active {
  transform: scale(0.88);
}

.fav-overlay ion-icon {
  font-size: 20px;
}

.fav-overlay--active {
  color: var(--app-error);
}

ion-button ion-icon {
  font-size: 22px;
}
</style>
