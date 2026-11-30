<template>
  <div class="groupe">
    <button
      type="button"
      class="google"
      :disabled="enCours"
      :aria-busy="enCours"
      @click="connecter"
    >
      <svg
        class="logo"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          class="bleu"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          class="vert"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          class="jaune"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
        />
        <path
          class="rouge"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
        />
      </svg>
      <span>{{ enCours ? 'Connexion en cours…' : 'Continuer avec Google' }}</span>
    </button>
    <p
      v-if="erreur"
      class="erreur"
      role="alert"
    >
      {{ erreur }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { useConnexionGoogle } from '@/composables/useConnexionGoogle'
import type { TypeCompte } from '@/types/utilisateur'

const props = defineProps<{ typeCompteInitial?: TypeCompte }>()
const { enCours, erreur, connecter } = useConnexionGoogle(() => props.typeCompteInitial)
</script>

<style scoped>
.groupe {
  display: grid;
  gap: 6px;
}
.google {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  height: 48px;
  color: var(--ion-text-color);
  background: var(--app-surface);
  border: 0;
  border-radius: var(--app-radius);
  box-shadow: var(--app-shadow);
  cursor: pointer;
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  transition:
    transform 160ms,
    box-shadow 160ms;
}
.google:hover:not(:disabled) {
  box-shadow: var(--app-shadow-md);
  transform: translateY(-2px);
}
.google:active:not(:disabled) {
  transform: scale(0.99);
}
.google:disabled {
  cursor: wait;
  opacity: 0.7;
}
.logo {
  width: 20px;
  height: 20px;
}
.bleu {
  fill: var(--app-google-blue);
}
.vert {
  fill: var(--app-google-green);
}
.jaune {
  fill: var(--app-google-yellow);
}
.rouge {
  fill: var(--app-google-red);
}
.erreur {
  margin: 0;
  color: var(--app-error);
  font-size: 12px;
  text-align: center;
}
</style>
