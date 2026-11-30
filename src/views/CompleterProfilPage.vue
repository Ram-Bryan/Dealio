<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Compléter mon profil</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <main class="contenu">
        <div class="intro">
          <span class="badge">DERNIÈRE ÉTAPE</span>
          <h1>Bienvenue sur Dealio</h1>
          <p>Ajoutez les informations utiles pour contacter les membres et publier vos annonces.</p>
          <p
            v-if="authStore.utilisateur?.email"
            class="email"
          >
            {{ authStore.utilisateur.email }}
          </p>
        </div>

        <form
          class="formulaire"
          novalidate
          @submit.prevent="soumettre"
        >
          <ChampSaisie
            id="nom-profil"
            v-model="nom"
            label="Nom complet ou Société"
            placeholder="Ex. Andry Rakoto"
            autocomplete="name"
            :icone="personOutline"
            :erreur="erreurs.nom"
            required
            @blur="validerNomChamp"
          />

          <ChampSaisie
            id="telephone-profil"
            :model-value="telephone"
            label="Numéro WhatsApp / Mobile"
            type="tel"
            placeholder="34 12 345 67"
            prefixe="🇲🇬 +261"
            autocomplete="tel"
            inputmode="tel"
            :maxlength="12"
            :icone-fin="phonePortraitOutline"
            :erreur="erreurs.telephone"
            required
            @update:model-value="modifierTelephone"
            @blur="validerTelephoneChamp"
          >
            <template #aide>
              <p class="aide">
                Numéros compatibles : 032, 033, 034, 037 et 038.
              </p>
            </template>
          </ChampSaisie>

          <ChampVille v-model="ville" />

          <fieldset class="choix-role">
            <legend>Votre type d’activité</legend>
            <div class="grille">
              <button
                v-for="role in ROLES"
                :key="role.id"
                type="button"
                class="carte-role"
                :class="{ selectionne: typeCompte === role.id }"
                :aria-pressed="typeCompte === role.id"
                @click="choisirRole(role.id)"
              >
                <strong>{{ role.titre }}</strong>
                <span>{{ role.description }}</span>
              </button>
            </div>
            <p
              v-if="erreurs.typeCompte"
              class="erreur"
              role="alert"
            >
              {{ erreurs.typeCompte }}
            </p>
          </fieldset>

          <ConditionsInscription
            :conditions="conditionsAcceptees"
            :alertes="alertesWhatsApp"
            :erreur="erreurs.conditions"
            @update:conditions="conditionsAcceptees = $event"
            @update:alertes="alertesWhatsApp = $event"
          />

          <p
            v-if="erreurGenerale"
            class="erreur-generale"
            role="alert"
          >
            {{ erreurGenerale }}
          </p>

          <BoutonPrincipal
            label="Enregistrer et continuer"
            :loading="authStore.chargement"
          />
        </form>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue'
import { personOutline, phonePortraitOutline } from 'ionicons/icons'
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import BoutonPrincipal from '@/components/inscription/BoutonPrincipal.vue'
import ChampSaisie from '@/components/inscription/ChampSaisie.vue'
import ChampVille from '@/components/inscription/ChampVille.vue'
import ConditionsInscription from '@/components/inscription/ConditionsInscription.vue'
import { VILLE_DEFAUT } from '@/constants/inscription'
import { MESSAGES_VALIDATION } from '@/constants/validation'
import { useAuthStore } from '@/stores/auth'
import type { TypeCompte } from '@/types/utilisateur'
import { cibleRedirectionSure } from '@/utils/redirection'
import { formaterTelephoneMobile, normaliserTelephone, validerTelephone } from '@/utils/telephone'
import { validerNom } from '@/utils/validation'

const ROLES: { id: TypeCompte; titre: string; description: string }[] = [
  { id: 'particulier', titre: 'Particulier', description: 'Acheter, louer et vendre en direct' },
  { id: 'pro', titre: 'Pro & Agent', description: 'Agence immobilière, auto ou commerce' },
]

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()
const typeCompteRoute = route.query.typeCompte
const nom = ref(authStore.profil?.nom ?? authStore.utilisateur?.displayName ?? '')
const telephone = ref(formaterTelephoneMobile(authStore.profil?.telephone ?? ''))
const typeCompte = ref<TypeCompte | null>(
  typeCompteRoute === 'particulier' || typeCompteRoute === 'pro'
    ? typeCompteRoute
    : (authStore.profil?.typeCompte ?? null),
)
const ville = ref(authStore.profil?.ville ?? VILLE_DEFAUT)
const alertesWhatsApp = ref(authStore.profil?.alertesWhatsApp ?? false)
const conditionsAcceptees = ref(authStore.profil?.conditionsAcceptees ?? false)
const erreurGenerale = ref<string | null>(null)
const erreurs = reactive({
  nom: null as string | null,
  telephone: null as string | null,
  typeCompte: null as string | null,
  conditions: null as string | null,
})
const nomNettoye = computed(() => nom.value.trim())

function validerNomChamp(): void {
  erreurs.nom = validerNom(nom.value)
}

function modifierTelephone(valeur: string): void {
  telephone.value = formaterTelephoneMobile(valeur)
  erreurs.telephone = null
  erreurGenerale.value = null
}

function validerTelephoneChamp(): void {
  const normalise = normaliserTelephone(telephone.value)
  erreurs.telephone = !telephone.value.trim()
    ? MESSAGES_VALIDATION.telephoneRequis
    : validerTelephone(normalise)
      ? null
      : MESSAGES_VALIDATION.telephoneInvalide
}

function choisirRole(role: TypeCompte): void {
  typeCompte.value = role
  erreurs.typeCompte = null
  erreurGenerale.value = null
}

async function soumettre(): Promise<void> {
  if (authStore.chargement) return
  erreurGenerale.value = null
  validerNomChamp()
  validerTelephoneChamp()
  erreurs.typeCompte = typeCompte.value ? null : 'Choisissez votre type d’activité.'
  erreurs.conditions = conditionsAcceptees.value
    ? null
    : 'Vous devez accepter les conditions d’utilisation.'
  if (
    erreurs.nom ||
    erreurs.telephone ||
    erreurs.typeCompte ||
    erreurs.conditions ||
    !typeCompte.value
  )
    return

  try {
    await authStore.completerProfil({
      nom: nomNettoye.value,
      telephone: normaliserTelephone(telephone.value),
      typeCompte: typeCompte.value,
      ville: ville.value,
      alertesWhatsApp: alertesWhatsApp.value,
      conditionsAcceptees: conditionsAcceptees.value,
    })
    await router.replace(cibleRedirectionSure(route.query.redirect ?? route.query.redirection))
  } catch (erreur) {
    erreurGenerale.value =
      erreur instanceof Error ? erreur.message : MESSAGES_VALIDATION.erreurInconnue
  }
}
</script>

<style scoped>
.contenu {
  width: min(100%, 520px);
  margin: 0 auto;
  padding: 20px 4px 40px;
}
.intro {
  margin-bottom: 24px;
}
.badge {
  display: inline-block;
  padding: 6px 10px;
  color: var(--ion-color-primary);
  background: var(--app-primary-fixed);
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.04em;
}
h1 {
  margin: 14px 0 8px;
  color: var(--ion-text-color);
  font-size: 25px;
  font-weight: 800;
}
.intro p {
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 14px;
  line-height: 1.55;
}
.intro .email {
  margin-top: 10px;
  color: var(--ion-color-primary);
  font-size: 13px;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.formulaire {
  display: grid;
  gap: 20px;
}
.aide {
  margin: 0;
  color: var(--app-text-secondary);
  font-size: 12px;
}
.choix-role {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.choix-role legend {
  margin-bottom: 8px;
  color: var(--ion-color-primary);
  font-size: 12px;
  font-weight: 600;
}
.grille {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}
.carte-role {
  display: grid;
  gap: 6px;
  min-height: 94px;
  padding: 12px;
  color: var(--ion-text-color);
  text-align: left;
  background: var(--app-surface);
  border: 1px solid transparent;
  border-radius: var(--app-radius);
  box-shadow: var(--app-shadow);
  cursor: pointer;
  font: inherit;
}
.carte-role.selectionne {
  border-color: var(--ion-color-primary);
  box-shadow: var(--app-shadow-md);
}
.carte-role strong {
  font-size: 14px;
}
.carte-role span {
  color: var(--app-text-secondary);
  font-size: 12px;
  line-height: 1.4;
}
.erreur {
  margin: 8px 0 0;
  color: var(--app-error);
  font-size: 12px;
}
.erreur-generale {
  margin: 0;
  padding: 12px;
  color: var(--app-error);
  background: var(--app-surface);
  border: 1px solid var(--app-error);
  border-radius: var(--app-radius);
  font-size: 13px;
}
</style>
