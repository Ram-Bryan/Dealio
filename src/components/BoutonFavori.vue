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
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { IonButton, IonIcon } from '@ionic/vue'
import { heart, heartOutline } from 'ionicons/icons'
import type { Periodicite } from '@/constants/periodicites'
import { useAuthStore } from '@/stores/auth'
import { ajouterFavori, retirerFavori, estFavori } from '@/services/favoris'

const props = defineProps<{ annonceId: string; titre: string; prix: number; periodicite?: Periodicite; villeNom: string; miniature?: string }>()
const auth = useAuthStore()
const router = useRouter()
const favori = ref(false)

onMounted(async () => { if (auth.estConnecte) favori.value = await estFavori(props.annonceId).catch(() => false) })

async function basculer() {
  if (!auth.estConnecte) { await router.push('/connexion'); return }
  try {
    if (favori.value) await retirerFavori(props.annonceId)
    else await ajouterFavori({ annonceId: props.annonceId, titre: props.titre, prix: props.prix, periodicite: props.periodicite, villeNom: props.villeNom, miniature: props.miniature })
    favori.value = !favori.value
  } catch (error) {
    console.error(error)
  }
}
</script>
