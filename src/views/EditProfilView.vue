<template>
  <ion-page>
    <ion-header class="edit-profile-header">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/profil" text="" />
        </ion-buttons>
        <ion-title>Modifier le profil</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="edit-profile-content">
      <main class="edit-profile-main">
        <ErrorAlert :message="erreur" />

        <section class="profile-card">
          <div class="avatar-preview">
            <span>{{ initiale }}</span>
          </div>
          <div class="profile-card-copy">
            <h2>Informations personnelles</h2>
            <p>Mettez à jour les détails visibles sur vos annonces.</p>
          </div>
        </section>

        <section class="form-card">
          <FormField
            id="nom"
            v-model="nom"
            label="Nom complet"
            placeholder="Votre nom"
            :error="nomErreur"
          />

          <TelephoneInput
            v-model="telephone"
            v-model:indicatif="codePays"
            label="Téléphone"
            :error="telephoneErreur"
          />
        </section>

        <!-- Bouton Enregistrer, directement dans le flux -->
        <div class="save-block">
          <PrimaryButton
            label="Enregistrer"
            :loading="chargement"
            :disabled="chargement"
            @click="enregistrer"
          />
        </div>

        <button type="button" class="delete-account" @click="supprimer">
          Supprimer mon compte
        </button>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { CountryCode } from 'libphonenumber-js/max'
import { useRouter } from 'vue-router'
import { IonPage, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, alertController } from '@ionic/vue'
import FormField from '@/components/FormField.vue'
import TelephoneInput from '@/components/TelephoneInput.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
import { useAuthStore } from '@/stores/auth'
import { mettreAJourProfil, supprimerCompte } from '@/services/utilisateurs'
import { messageErreurClient } from '@/utils/errors'
import { analyserTelephone, formaterTelephoneNational, normaliserTelephone } from '@/utils/telephone'

const auth = useAuthStore()
const router = useRouter()
const nom = ref('')
const telephone = ref('')
const codePays = ref('MG')
const erreur = ref('')
const nomErreur = ref('')
const telephoneErreur = ref('')
const chargement = ref(false)

watch([telephone, codePays], () => {
  telephoneErreur.value = ''
})

const initiale = computed(() => (nom.value || auth.profil?.nom || auth.utilisateur?.email || 'U').charAt(0).toUpperCase())

onMounted(() => {
  nom.value = auth.profil?.nom || auth.utilisateur?.displayName || ''
  const profilTelephone = auth.profil?.telephone || ''
  const paysEnregistre = auth.profil?.paysTelephone as CountryCode | undefined
  const formatte = formaterTelephoneNational(profilTelephone, paysEnregistre)
  codePays.value = formatte.pays || 'MG'
  telephone.value = formatte.national
})

function numeroComplet(): string {
  return normaliserTelephone(telephone.value, codePays.value as CountryCode) ?? ''
}

async function enregistrer() {
  nomErreur.value = ''
  telephoneErreur.value = ''
  erreur.value = ''

  if (nom.value.trim().length < 2) {
    nomErreur.value = 'Veuillez saisir votre nom.'
    return
  }
  const validationTelephone = analyserTelephone(telephone.value, codePays.value as CountryCode)
  if (!validationTelephone.valide) {
    telephoneErreur.value = validationTelephone.erreur
    return
  }

  chargement.value = true
  try {
    await mettreAJourProfil({ nom: nom.value, telephone: numeroComplet(), paysTelephone: codePays.value })
    await router.replace('/profil')
  } catch (e) {
    erreur.value = messageErreurClient(e, 'Impossible d’enregistrer les modifications')
  } finally {
    chargement.value = false
  }
}

async function supprimer() {
  const alerte = await alertController.create({
    header: 'Supprimer le compte ?',
    message: 'Vos annonces seront supprimées définitivement de l’affichage.',
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Supprimer', role: 'destructive', handler: async () => {
        try {
          await supprimerCompte()
          await router.replace('/connexion')
        } catch (e) {
          erreur.value = messageErreurClient(e, 'Impossible de supprimer le compte')
        }
      } },
    ],
  })
  await alerte.present()
}
</script>

<style scoped>
.edit-profile-content {
  --background: #f5f7fb;
}
.edit-profile-main {
  width: min(680px, 100%);
  margin: auto;
  padding: 16px 14px 32px;
}
.general-error { display: block; margin-bottom: 12px; }

.profile-card {
  display: flex;
  align-items: center;
  gap: 14px;
  background: white;
  border: 1px solid #edf0f4;
  border-radius: 18px;
  padding: 16px;
  margin-bottom: 12px;
}
.avatar-preview {
  width: 64px;
  height: 64px;
  flex: 0 0 64px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2563eb, #60a5fa);
  color: white;
  display: grid;
  place-items: center;
  font-size: 24px;
  font-weight: 800;
  box-shadow: 0 8px 18px rgba(37,99,235,.18);
}
.profile-card-copy h2 { margin: 0 0 3px; font-size: 16px; }
.profile-card-copy p { margin: 0; color: #7b8796; font-size: 12px; }

.form-card {
  background: white;
  border: 1px solid #edf0f4;
  border-radius: 18px;
  padding: 16px;
}

/* Bloc du bouton Enregistrer, juste au-dessus de "Supprimer mon compte" */
.save-block {
  margin-top: 16px;
}
.save-block :deep(ion-button) {
  margin: 0;
  height: 48px;
  font-weight: 700;
  --border-radius: 12px;
}

.delete-account {
  width: 100%;
  height: 44px;
  margin-top: 8px;
  border: 0;
  background: transparent;
  color: var(--ion-color-danger);
  font-weight: 700;
}
</style>
