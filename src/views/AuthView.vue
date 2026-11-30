<template>
  <ion-page>
    <ion-content class="auth-page ion-padding">
      <div class="brand">
        <div class="brand-mark">
          D
        </div><h1>Dealio</h1>
      </div>
      <div class="card">
        <h2>{{ mode === 'inscription' ? 'Créer un compte' : mode === 'reset' ? 'Réinitialiser le mot de passe' : 'Bienvenue' }}</h2>
        <ion-note
          v-if="erreur"
          color="danger"
        >
          {{ erreur }}
        </ion-note>
        <FormField
          v-if="mode === 'inscription'"
          id="nom"
          v-model="nom"
          label="Nom"
        />
        <FormField
          v-if="mode === 'inscription'"
          id="tel"
          v-model="telephone"
          label="Téléphone"
          type="tel"
          placeholder="034 00 000 00"
        />
        <FormField
          id="email"
          v-model="email"
          label="Email"
          type="email"
        />
        <FormField
          v-if="mode !== 'reset'"
          id="password"
          v-model="motDePasse"
          label="Mot de passe"
          type="password"
        />
        <PrimaryButton
          :label="mode === 'inscription' ? 'S’inscrire' : mode === 'reset' ? 'Envoyer le lien' : 'Se connecter'"
          :loading="chargement"
          :disabled="chargement"
          @click="agir"
        />
        <ion-button
          v-if="mode === 'connexion'"
          fill="clear"
          expand="block"
          router-link="/inscription"
        >
          Créer un compte
        </ion-button>
        <ion-button
          v-if="mode === 'connexion'"
          fill="clear"
          expand="block"
          size="small"
          router-link="/mot-de-passe-oublie"
        >
          Mot de passe oublié ?
        </ion-button>
        <ion-button
          v-if="mode !== 'connexion'"
          fill="clear"
          expand="block"
          router-link="/connexion"
        >
          Retour à la connexion
        </ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { IonPage, IonContent, IonButton, IonNote } from '@ionic/vue'
import FormField from '@/components/FormField.vue'
import PrimaryButton from '@/components/PrimaryButton.vue'
import { inscrire, connecter, envoyerResetMotDePasse } from '@/services/auth'
const route = useRoute()
const router = useRouter()
const mode = String(route.name).includes('inscription') ? 'inscription' : route.name === 'mot-de-passe-oublie' ? 'reset' : 'connexion'
const nom=ref(''); const telephone=ref(''); const email=ref(''); const motDePasse=ref(''); const erreur=ref(''); const chargement=ref(false)
async function agir(){ erreur.value=''; chargement.value=true
 try { if(mode==='inscription') await inscrire(email.value,motDePasse.value,nom.value,telephone.value)
       else if(mode==='reset'){ await envoyerResetMotDePasse(email.value); erreur.value='Lien envoyé. Consultez votre boîte mail.'; chargement.value=false; return }
       else await connecter(email.value,motDePasse.value)
       await router.replace(String(route.query.redirection||'/accueil'))
 } catch(e){ erreur.value=e instanceof Error?e.message:'Une erreur est survenue' } finally {chargement.value=false}
}
</script>
<style scoped>
.auth-page{--background:linear-gradient(145deg,#f0fdfa,#f8fafc)}.brand{display:flex;align-items:center;gap:10px;justify-content:center;margin:44px 0 24px}.brand-mark{width:44px;height:44px;border-radius:14px;background:var(--ion-color-primary);color:white;display:grid;place-items:center;font-size:24px;font-weight:800}.brand h1{font-size:28px;margin:0}.card{max-width:420px;margin:auto;background:white;border-radius:20px;padding:24px;box-shadow:0 12px 40px rgba(15,118,110,.12)}h2{margin:0 0 20px}.card ion-note{display:block;margin-bottom:12px}
</style>
