<template>
  <button
    type="button"
    class="favori-button"
    :class="{ 'favori-button--actif': favori }"
    :aria-label="favori ? 'Retirer des favoris' : 'Ajouter aux favoris'"
    :aria-pressed="favori"
    @click.stop.prevent="basculer"
  >
    <ion-icon :icon="favori ? heart : heartOutline" aria-hidden="true" />
  </button>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { IonIcon } from '@ionic/vue'
import { heart, heartOutline } from 'ionicons/icons'
import type { Periodicite } from '@/constants/periodicites'
import type { TypeTransaction } from '@/constants/typesTransaction'
import { useAuthStore } from '@/stores/auth'
import { useFavorisStore } from '@/stores/favoris'

const props = defineProps<{
  annonceId: string
  titre: string
  prix: number
  periodicite?: Periodicite
  villeNom: string
  miniature?: string
  typeTransaction?: TypeTransaction
  categorieId?: string
}>()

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
    typeTransaction: props.typeTransaction,
    categorieId: props.categorieId,
  })
}
</script>

<style scoped>
.favori-button {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.65);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.88);
  color: #334155;
  box-shadow: 0 3px 12px rgba(15, 23, 42, 0.16);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  cursor: pointer;
  transition: transform 160ms ease, background 160ms ease, color 160ms ease;
  -webkit-tap-highlight-color: transparent;
}

.favori-button ion-icon {
  font-size: 20px;
  transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.favori-button:active {
  transform: scale(0.9);
}

.favori-button--actif {
  color: #e11d48;
}

.favori-button--actif ion-icon {
  transform: scale(1.08);
}

.favori-button:focus-visible {
  outline: 3px solid var(--app-primary);
  outline-offset: 2px;
}

.ion-palette-dark .favori-button {
  background: rgba(19, 30, 51, 0.86);
  border-color: rgba(255, 255, 255, 0.14);
  color: #eef3ff;
}
</style>
