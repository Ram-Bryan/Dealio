<template>
  <ion-button
    fill="clear"
    size="small"
    :color="favori ? 'danger' : 'medium'"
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

const props = defineProps<{ annonceId: string; titre: string; prix: number; periodicite?: Periodicite; villeNom: string; miniature?: string }>()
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
