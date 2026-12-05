<template>
  <Teleport to="body">
    <div class="report-overlay" role="dialog" aria-modal="true" aria-labelledby="report-title" @click.self="fermer">
        <section class="report-sheet">
          <div class="sheet-handle" aria-hidden="true" />

          <header class="report-heading">
            <h1 id="report-title">Signaler l'annonce</h1>
            <button type="button" class="close-button" aria-label="Fermer" @click="fermer">
              <ion-icon :icon="closeOutline" />
            </button>
          </header>

          <label class="report-label" for="motif">Motif du signalement</label>
          <textarea
            id="motif"
            ref="champMotif"
            v-model="motif"
            class="report-textarea"
            rows="4"
            maxlength="500"
            placeholder="Décrivez précisément le problème rencontré avec cette annonce (arnaque, contenu inapproprié, bien déjà loué, etc.)…"
            :aria-invalid="Boolean(erreur)"
          />
          <div class="report-meta">
            <span :class="{ 'meta-error': Boolean(erreur) }">{{ erreur || 'Entre 5 et 500 caractères' }}</span>
            <span>{{ formaterNombre(motif.length) }} / {{ formaterNombre(500) }}</span>
          </div>

          <ErrorAlert v-if="erreurEnvoi" :message="erreurEnvoi" />

          <footer class="report-actions">
            <button type="button" class="app-btn app-btn--ghost" @click="fermer">Annuler</button>
            <button
              type="button"
              class="app-btn app-btn--primary"
              :disabled="chargement || motif.trim().length < 5"
              @click="envoyer"
            >
              <ion-spinner v-if="chargement" name="crescent" />
              <span v-else>Enregistrer</span>
            </button>
          </footer>
        </section>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import { IonIcon, IonSpinner, toastController } from '@ionic/vue'
import { closeOutline } from 'ionicons/icons'
import ErrorAlert from '@/components/ErrorAlert.vue'
import { signalerAnnonce } from '@/services/signalements'
import { messageErreurClient } from '@/utils/errors'
import { formaterNombre } from '@/utils/nombres'

const props = defineProps<{ annonceId: string }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const motif = ref('')
const erreur = ref('')
const erreurEnvoi = ref('')
const chargement = ref(false)
const champMotif = ref<HTMLTextAreaElement | null>(null)

onMounted(() => {
  void nextTick(() => champMotif.value?.focus())
  window.addEventListener('keydown', surTouche)
})

onUnmounted(() => {
  window.removeEventListener('keydown', surTouche)
})

function surTouche(event: KeyboardEvent): void {
  if (event.key === 'Escape') fermer()
}

function fermer(): void {
  if (chargement.value) return
  emit('close')
}

async function envoyer() {
  erreur.value = ''
  erreurEnvoi.value = ''
  if (motif.value.trim().length < 5) {
    erreur.value = 'Le motif doit contenir au moins 5 caractères.'
    return
  }

  chargement.value = true
  try {
    await signalerAnnonce(props.annonceId, motif.value)
    const toast = await toastController.create({
      message: 'Annonce signalée',
      duration: 2200,
      position: 'top',
      cssClass: 'success-toast',
      icon: 'checkmark-circle-outline',
    })
    await toast.present()
    emit('close')
  } catch (e) {
    erreurEnvoi.value = messageErreurClient(e, 'Impossible d’envoyer le signalement')
  } finally {
    chargement.value = false
  }
}
</script>

<style scoped>
.report-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(11, 28, 48, 0.48);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  animation: overlay-in 200ms ease both;
}

.report-sheet {
  width: min(640px, 100%);
  max-height: 92dvh;
  overflow-y: auto;
  padding: 10px 20px calc(20px + env(safe-area-inset-bottom));
  border-radius: var(--app-radius-xl) var(--app-radius-xl) 0 0;
  background: var(--app-surface);
  box-shadow: var(--app-shadow-floating);
  animation: sheet-up 280ms cubic-bezier(0.22, 0.8, 0.28, 1) both;
}

.sheet-handle {
  width: 44px;
  height: 5px;
  margin: 2px auto 16px;
  border-radius: 999px;
  background: var(--app-border-strong);
}

.report-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.report-heading h1 {
  flex: 1;
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.close-button {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--app-text-secondary);
  cursor: pointer;
}

.close-button ion-icon {
  font-size: 24px;
}

.report-label {
  display: block;
  margin-bottom: 8px;
  color: var(--app-text);
  font-size: 13px;
  font-weight: 700;
}

.report-textarea {
  display: block;
  width: 100%;
  min-height: 116px;
  padding: 14px;
  border: 1px solid var(--app-field-border);
  border-radius: var(--app-radius-md);
  background: var(--app-field-background);
  color: var(--app-text);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.55;
  resize: vertical;
}

.report-textarea::placeholder {
  color: var(--app-text-muted);
}

.report-textarea:focus {
  outline: none;
  border-color: var(--app-primary);
  background: var(--app-surface);
  box-shadow: var(--app-field-focus-shadow);
}

.report-meta {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: 7px 2px 14px;
  color: var(--app-text-muted);
  font-size: 11px;
  font-weight: 600;
}

.meta-error {
  color: var(--app-danger);
}

.report-actions {
  display: grid;
  grid-template-columns: 1fr 1.35fr;
  gap: 10px;
}

.report-actions .app-btn {
  min-height: 50px;
  padding: 0 12px;
  font-size: 14px;
}

.report-actions ion-spinner {
  width: 20px;
  height: 20px;
}

.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 220ms ease;
}

.sheet-enter-active .report-sheet,
.sheet-leave-active .report-sheet {
  transition: transform 280ms cubic-bezier(0.22, 0.8, 0.28, 1);
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}

.sheet-enter-from .report-sheet,
.sheet-leave-to .report-sheet {
  transform: translateY(100%);
}

@keyframes overlay-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes sheet-up {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}

@media (max-width: 380px) {
  .report-actions {
    grid-template-columns: 1fr;
  }
}
</style>
