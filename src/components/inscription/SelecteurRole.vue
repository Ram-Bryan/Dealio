<template>
  <section class="roles">
    <h2>Votre type d'activité sur Dealio</h2>
    <div class="grille">
      <button
        v-for="role in ROLES"
        :key="role.id"
        type="button"
        class="carte"
        :class="{ selectionne: roleSelectionne === role.id }"
        :aria-pressed="roleSelectionne === role.id"
        @click="roleSelectionne = role.id"
      >
        <span class="haut">
          <span class="rond">
            <ion-icon
              :icon="role.icone"
              aria-hidden="true"
            />
          </span>
          <span
            class="badge"
            :class="role.id"
          >{{ role.badge }}</span>
        </span>
        <span class="titre">{{ role.titre }}</span>
        <span class="description">{{ role.description }}</span>
        <span
          v-if="roleSelectionne === role.id"
          class="coche"
          aria-hidden="true"
        >
          <ion-icon
            :icon="checkmarkOutline"
            aria-hidden="true"
          />
        </span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { IonIcon } from '@ionic/vue'
import { checkmarkOutline, personOutline, storefrontOutline } from 'ionicons/icons'
import type { TypeCompte } from '@/types/utilisateur'

const ROLES = [
  {
    id: 'particulier',
    titre: 'Particulier',
    description: 'Acheter, louer et vendre en direct',
    badge: 'Gratuit',
    icone: personOutline,
  },
  {
    id: 'pro',
    titre: 'Pro & Agent',
    description: 'Agences immo, autos & commerces',
    badge: 'Pro',
    icone: storefrontOutline,
  },
] as const

const roleSelectionne = defineModel<TypeCompte>({ default: 'particulier' })
</script>

<style scoped>
.roles h2 {
  margin: 0 0 10px;
  color: var(--app-text-secondary);
  font-size: 13px;
  font-weight: 500;
}
.grille {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.carte {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 128px;
  padding: 14px;
  text-align: left;
  background: var(--app-surface);
  border: 1px solid transparent;
  border-radius: var(--app-radius);
  box-shadow: var(--app-shadow);
  cursor: pointer;
  opacity: 0.9;
  transition:
    transform 160ms,
    box-shadow 160ms,
    opacity 160ms;
  font: inherit;
}
.carte.selectionne {
  opacity: 1;
  border-color: var(--ion-color-primary);
}
.carte:active {
  transform: scale(0.98);
}
.haut {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 8px;
}
.rond {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  color: var(--app-text-secondary);
  background: var(--app-surface-container);
  border-radius: 999px;
  font-size: 20px;
}
.selectionne .rond {
  color: var(--ion-color-primary);
  background: var(--app-primary-fixed);
}
.badge {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
}
.badge.particulier {
  color: var(--app-on-secondary-container);
  background: var(--app-secondary-container);
}
.badge.pro {
  color: var(--app-on-tertiary-fixed);
  background: var(--app-tertiary-fixed);
}
.titre {
  display: block;
  margin-bottom: 2px;
  color: var(--ion-text-color);
  font-size: 17px;
  font-weight: 600;
  line-height: 22px;
}
.description {
  display: block;
  color: var(--app-text-secondary);
  font-size: 12px;
  line-height: 1.35;
}
.coche {
  position: absolute;
  top: -4px;
  right: -4px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  color: var(--app-on-primary);
  background: var(--ion-color-primary);
  border-radius: 999px;
  box-shadow: var(--app-shadow);
  font-size: 14px;
}
</style>
