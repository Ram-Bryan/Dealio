<template>
  <ion-modal
    :is-open="afficher"
    class="welcome-modal"
    :backdrop-dismiss="true"
    @did-dismiss="terminer"
  >
    <ion-content class="welcome-sheet-content" :scroll-y="false">
      <section class="welcome-sheet">
        <div class="welcome-mark" aria-hidden="true">
          <img src="/icon-app.png" alt="">
        </div>

        <h1>Bienvenue sur Dealio</h1>
        <p class="welcome-description">
          Publiez vos annonces, contactez les vendeurs ou acheteurs intéressés et suivez vos transactions depuis votre profil.
        </p>

        <div class="welcome-actions">
          <button type="button" class="welcome-guide" @click="ouvrirGuide">
            <span>
              <strong>Comment ça marche</strong>
            </span>
            <ion-icon :icon="chevronForwardOutline" aria-hidden="true" />
          </button>

          <button type="button" class="app-btn app-btn--primary app-btn--block welcome-explore" @click="fermerPourExplorer">
            Explorer
          </button>
        </div>
      </section>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Preferences } from '@capacitor/preferences'
import { IonModal, IonContent, IonIcon } from '@ionic/vue'
import { chevronForwardOutline } from 'ionicons/icons'
import { useAuthStore } from '@/stores/auth'
import { proposerPermissionNotifications } from '@/services/notificationsSysteme'

const router = useRouter()
const auth = useAuthStore()
const afficher = ref(false)
const naviguerVersGuide = ref(false)
let uidVu: string | null = null
let fermetureEnCours = false

function cleBienvenue(uid: string): string {
  return `dealio-bienvenue-v1:${uid}`
}

async function verifierPremiereExperience(): Promise<void> {
  await auth.attendreSession()
  const uid = auth.utilisateur?.uid
  if (!uid || uidVu === uid) return

  uidVu = uid
  const resultat = await Preferences.get({ key: cleBienvenue(uid) })
  if (resultat.value === 'true') {
    await proposerPermissionNotifications()
    return
  }

  window.setTimeout(() => {
    afficher.value = true
  }, 1050)
}

watch(
  () => auth.utilisateur?.uid,
  () => { void verifierPremiereExperience() },
  { immediate: true },
)

function ouvrirGuide(): void {
  naviguerVersGuide.value = true
  afficher.value = false
}

function fermerPourExplorer(): void {
  naviguerVersGuide.value = false
  afficher.value = false
}

async function terminer(): Promise<void> {
  if (fermetureEnCours || !uidVu) return
  fermetureEnCours = true

  await Preferences.set({ key: cleBienvenue(uidVu), value: 'true' })

  if (naviguerVersGuide.value) {
    naviguerVersGuide.value = false
    await router.push('/comment-ca-marche')
  }

  await proposerPermissionNotifications()
  fermetureEnCours = false
}
</script>

<style scoped>
.welcome-modal {
  --width: min(420px, calc(100% - 32px));
  --height: auto;
  --max-height: calc(100dvh - 48px);
  --border-radius: var(--app-radius-xl);
  --box-shadow: var(--app-shadow-floating);
  align-items: center;
  justify-content: center;
}

.welcome-sheet-content {
  --background: transparent;
}

.welcome-sheet {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 0;
  padding: 28px 24px 24px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-xl);
  background: var(--app-surface);
  text-align: center;
}

.welcome-mark {
  width: 72px;
  height: 72px;
  margin-bottom: 14px;
  overflow: hidden;
  border-radius: 50%;
}

.welcome-mark img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.welcome-eyebrow {
  margin: 0 0 5px;
  color: var(--app-primary);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.welcome-sheet h1 {
  margin: 0 0 8px;
  color: var(--app-text);
  font-size: 23px;
  font-weight: 800;
  letter-spacing: -0.035em;
  line-height: 1.16;
}

.welcome-description {
  max-width: 430px;
  margin: 0 0 16px;
  color: var(--app-text-secondary);
  font-size: 13px;
  line-height: 1.55;
  margin-bottom: 20px;
}

.welcome-actions {
  display: grid;
  width: 100%;
  gap: 10px;
}

.welcome-guide {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 52px;
  padding: 8px 12px;
  border: 1px solid var(--app-border);
  border-radius: var(--app-radius-md);
  background: var(--app-bg);
  color: var(--app-text);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
}

.welcome-guide span {
  display: grid;
  gap: 2px;
}

.welcome-guide strong {
  font-size: 14px;
  font-weight: 800;
}

.welcome-guide small {
  color: var(--app-text-secondary);
  font-size: 11px;
  display: none;
}

.welcome-guide ion-icon {
  color: var(--app-primary);
  font-size: 19px;
}

.welcome-explore {
  min-height: 50px;
}
</style>
