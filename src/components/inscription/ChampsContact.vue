<template>
  <section
    class="coordonnees"
    aria-labelledby="titre-coordonnees"
  >
    <div class="en-tete">
      <h2 id="titre-coordonnees">
        Vos coordonnées
      </h2>
      <p>L'email crée le compte, le téléphone sert aux contacts et aux alertes WhatsApp.</p>
    </div>

    <ChampSaisie
      id="telephone"
      label="Numéro WhatsApp / Mobile"
      type="tel"
      placeholder="34 12 345 67"
      prefixe="🇲🇬 +261"
      :model-value="telephone"
      :icone-fin="phonePortraitOutline"
      :erreur="erreurTelephone"
      autocomplete="tel"
      inputmode="tel"
      :maxlength="12"
      required
      @update:model-value="$emit('update:telephone', $event)"
      @blur="$emit('blurTelephone')"
    >
      <template #info>
        <span class="contact-direct">
          <ion-icon
            :icon="flashOutline"
            aria-hidden="true"
          />
          Contact direct
        </span>
      </template>
      <template #aide>
        <p class="aide">
          <ion-icon
            :icon="checkmarkCircleOutline"
            aria-hidden="true"
          />
          Compatible 032, 033, 034, 037, 038 pour appels et WhatsApp
        </p>
      </template>
    </ChampSaisie>

    <ChampSaisie
      id="email"
      label="Adresse Email valide"
      type="email"
      placeholder="nom@exemple.mg"
      :model-value="email"
      :icone="mailOutline"
      :erreur="erreurEmail"
      autocomplete="email"
      inputmode="email"
      required
      @update:model-value="$emit('update:email', $event)"
      @blur="$emit('blurEmail')"
    />
  </section>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { checkmarkCircleOutline, flashOutline, mailOutline, phonePortraitOutline } from 'ionicons/icons'

import ChampSaisie from './ChampSaisie.vue'

defineProps<{
  telephone: string
  email: string
  erreurTelephone?: string | null
  erreurEmail?: string | null
}>()

defineEmits<{
  'update:telephone': [value: string]
  'update:email': [value: string]
  blurTelephone: []
  blurEmail: []
}>()
</script>

<style scoped>
.coordonnees { display: grid; gap: 16px; }
.en-tete h2 { margin: 0 0 4px; color: var(--ion-text-color); font-size: 14px; font-weight: 700; }
.en-tete p { margin: 0; color: var(--app-text-secondary); font-size: 12px; line-height: 1.5; }
.contact-direct { display: inline-flex; align-items: center; gap: 4px; color: var(--ion-color-secondary); font-size: 11px; font-weight: 700; }
.aide { display: flex; align-items: center; gap: 6px; margin: 0; color: var(--app-text-secondary); font-size: 12px; }
.aide ion-icon { color: var(--ion-color-secondary); font-size: 14px; }
</style>
