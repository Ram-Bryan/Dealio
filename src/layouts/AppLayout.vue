<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />

      <ion-tab-bar slot="bottom" class="tab-bar">
        <ion-tab-button tab="accueil" href="/accueil" class="tab-btn">
          <div class="tab-inner">
            <div class="tab-icon-wrap">
              <span class="tab-pill" aria-hidden="true" />
              <ion-icon :icon="homeOutline" class="tab-icon" />
            </div>
            <ion-label class="tab-label">Accueil</ion-label>
          </div>
        </ion-tab-button>

        <ion-tab-button tab="favoris" href="/favoris" class="tab-btn">
          <div class="tab-inner">
            <div class="tab-icon-wrap">
              <span class="tab-pill" aria-hidden="true" />
              <ion-icon :icon="heartOutline" class="tab-icon" />
            </div>
            <ion-label class="tab-label">Favoris</ion-label>
          </div>
        </ion-tab-button>

        <ion-tab-button
          tab="publier"
          href="/publier"
          class="tab-btn tab-btn--fab"
          aria-label="Publier une annonce"
        >
          <div class="tab-inner">
            <button type="button" class="publish-fab" aria-hidden="true" tabindex="-1">
              <ion-icon :icon="add" class="publish-fab__icon" />
            </button>
            <ion-label class="tab-label tab-label--fab">Publier</ion-label>
          </div>
        </ion-tab-button>

        <ion-tab-button tab="mes-annonces" href="/mes-annonces" class="tab-btn">
          <div class="tab-inner">
            <div class="tab-icon-wrap">
              <span class="tab-pill" aria-hidden="true" />
              <ion-icon :icon="listOutline" class="tab-icon" />
            </div>
            <ion-label class="tab-label">Publiées</ion-label>
          </div>
        </ion-tab-button>

        <ion-tab-button tab="profil" href="/profil" class="tab-btn">
          <div class="tab-inner">
            <div class="tab-icon-wrap">
              <span class="tab-pill" aria-hidden="true" />
              <ion-icon :icon="personOutline" class="tab-icon" />
              <ion-badge
                v-if="badgeProfil"
                color="danger"
                class="tab-dot"
                aria-label="Profil ou notifications à voir"
              />
            </div>
            <ion-label class="tab-label">Profil</ion-label>
          </div>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonBadge,
  IonIcon,
  IonLabel,
  IonPage,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
} from '@ionic/vue'
import { add, heartOutline, homeOutline, listOutline, personOutline } from 'ionicons/icons'
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'

const auth = useAuthStore()
const notifications = useNotificationsStore()

const badgeProfil = computed(() => {
  const email = auth.utilisateur?.email || auth.profil?.email
  const telephone = auth.profil?.telephone
  return notifications.nombre > 0 || !email || !telephone
})
</script>

<style scoped>
/* ═════════════════════════════════════════════════════════════════════════
   TAB BAR M3
   ═════════════════════════════════════════════════════════════════════════ */

.tab-bar {
  --background: var(--md-surface-container-lowest);
  --border: none;
  padding: 6px 8px calc(6px + env(safe-area-inset-bottom));
  overflow: visible;
  box-shadow: 0 -2px 12px rgba(11, 28, 48, 0.06);
  border-top: 1px solid var(--md-outline-variant);
}

@media (prefers-color-scheme: dark) {
  .tab-bar {
    box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.35);
  }
}

/* ═════════════════════════════════════════════════════════════════════════
   TAB BUTTON
   ═════════════════════════════════════════════════════════════════════════ */

.tab-btn {
  --color: var(--md-on-surface-variant);
  --color-selected: var(--md-on-secondary-container);
  --padding-top: 0;
  --padding-bottom: 0;
  --padding-start: 0;
  --padding-end: 0;
  flex: 1 1 0;
  min-width: 0;
  max-width: none;
  overflow: visible;
  transition: --color var(--duration-short) var(--ease-standard);
}

.tab-btn::part(native) {
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  overflow: visible;
}

.tab-inner {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 2px 0;
  width: 100%;
  pointer-events: none;
}

/* ═════════════════════════════════════════════════════════════════════════
   ICÔNE + PILL INDICATOR
   ═════════════════════════════════════════════════════════════════════════ */

.tab-icon-wrap {
  position: relative;
  display: grid;
  place-items: center;
  width: 56px;
  height: 32px;
}

.tab-pill {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 0;
  height: 32px;
  border-radius: var(--app-radius-pill);
  background: var(--md-secondary-container);
  opacity: 0;
  transform: scaleX(0.4);
  transition:
    width var(--duration-medium) var(--ease-emphasized),
    opacity var(--duration-medium) var(--ease-standard),
    transform var(--duration-medium) var(--ease-emphasized);
  pointer-events: none;
}

.tab-btn.tab-selected .tab-pill {
  width: 56px;
  opacity: 1;
  transform: scaleX(1);
}

.tab-icon {
  position: relative;
  z-index: 1;
  font-size: 22px;
  transition: color var(--duration-short) var(--ease-standard);
}

.tab-btn.tab-selected .tab-icon {
  color: var(--md-on-secondary-container);
  animation: m3-icon-bounce var(--duration-medium) var(--ease-emphasized);
}

/* ═════════════════════════════════════════════════════════════════════════
   LABEL
   ═════════════════════════════════════════════════════════════════════════ */

.tab-label {
  max-width: 100%;
  font: var(--typescale-label-sm);
  color: var(--md-on-surface-variant);
  margin: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  transition: color var(--duration-short) var(--ease-standard);
}

.tab-btn.tab-selected .tab-label {
  color: var(--md-on-secondary-container);
  font-weight: 600;
}

/* ═════════════════════════════════════════════════════════════════════════
   FAB CENTRAL (Publier)
   ═════════════════════════════════════════════════════════════════════════ */

.tab-btn--fab::part(native) {
  overflow: visible;
}

.tab-btn--fab .tab-inner {
  gap: 4px;
  padding-top: 0;
  transform: translateY(-14px);
}

.publish-fab {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  padding: 0;
  border: 0;
  border-radius: var(--app-radius-md);
  background: var(--md-primary-container);
  color: var(--md-on-primary-container);
  box-shadow:
    0 4px 10px rgba(30, 58, 138, 0.22),
    0 2px 4px rgba(30, 58, 138, 0.16),
    inset 0 1px 0 rgba(255, 255, 255, 0.15);
  pointer-events: none;
  transition:
    transform var(--duration-short) var(--ease-emphasized),
    box-shadow var(--duration-medium) var(--ease-standard),
    background var(--duration-short) var(--ease-standard);
}

.tab-btn--fab.tab-selected .publish-fab {
  background: var(--md-primary);
  color: var(--md-on-primary);
  box-shadow:
    0 6px 14px rgba(30, 58, 138, 0.32),
    0 3px 6px rgba(30, 58, 138, 0.22);
}

.tab-btn--fab:active .publish-fab {
  transform: scale(0.94);
}

.publish-fab__icon {
  font-size: 26px;
}

.tab-label--fab {
  transform: translateY(14px);
  margin-top: 0;
}

.tab-btn--fab.tab-selected .tab-label--fab {
  color: var(--md-primary);
}

/* ═════════════════════════════════════════════════════════════════════════
   BADGE (point rouge)
   ═════════════════════════════════════════════════════════════════════════ */

.tab-dot {
  position: absolute;
  top: 4px;
  right: 12px;
  min-width: 0;
  width: 8px;
  height: 8px;
  padding: 0;
  border-radius: 50%;
  border: 1.5px solid var(--md-surface-container-lowest);
  z-index: 2;
  animation: m3-scale-in var(--duration-medium) var(--ease-emphasized) both;
}

/* ═════════════════════════════════════════════════════════════════════════
   RESPONSIVE
   ═════════════════════════════════════════════════════════════════════════ */

@media (max-width: 360px) {
  .tab-label { font-size: 10px; }
  .tab-icon { font-size: 20px; }
  .publish-fab { width: 48px; height: 48px; }
}
</style>