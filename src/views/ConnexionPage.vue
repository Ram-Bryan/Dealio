<template>
  <ion-page>
    <ion-content>
      <main class="contenu">
        <EnteteConnexion />
        <SelecteurModeConnexion v-model="mode" />
        <PanneauTelephone v-show="mode === 'telephone'" />
        <PanneauEmail v-show="mode === 'email'" />
        <PiedConnexion />
      </main>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { IonContent, IonPage } from '@ionic/vue'

import EnteteConnexion from '@/components/connexion/EnteteConnexion.vue'
import PanneauEmail from '@/components/connexion/PanneauEmail.vue'
import PanneauTelephone from '@/components/connexion/PanneauTelephone.vue'
import PiedConnexion from '@/components/connexion/PiedConnexion.vue'
import SelecteurModeConnexion from '@/components/connexion/SelecteurModeConnexion.vue'

const mode = ref<'telephone' | 'email'>('telephone')
</script>
<style scoped>
.contenu { display: grid; gap: 16px; max-width: 480px; margin: 0 auto; padding: 16px 16px 48px; animation: retour-connexion 260ms ease-out both; }
@keyframes retour-connexion { from { opacity: 0; transform: translateX(-12px); } to { opacity: 1; transform: translateX(0); } }
@media (prefers-reduced-motion: reduce) { .contenu { animation: none; } }
</style>
