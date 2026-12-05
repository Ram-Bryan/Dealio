import { createRouter, createWebHistory } from '@ionic/vue-router'
import type { RouteLocationNormalized, RouteRecordRaw } from 'vue-router'

import { useAuthStore } from '@/stores/auth'
import AppLayout from '@/layouts/AppLayout.vue'
import AuthView from '@/views/AuthView.vue'
import MotDePasseOublieView from '@/views/MotDePasseOublieView.vue'
import VerificationEmailView from '@/views/VerificationEmailView.vue'
import AccueilView from '@/views/AccueilView.vue'
import DetailView from '@/views/DetailView.vue'
import PublierView from '@/views/PublierView.vue'
import MesAnnoncesView from '@/views/MesAnnoncesView.vue'
import FavorisView from '@/views/FavorisView.vue'
import ProfilView from '@/views/ProfilView.vue'
import EditProfilView from '@/views/EditProfilView.vue'
import NotificationsView from '@/views/NotificationsView.vue'
import CommentCaMarcheView from '@/views/CommentCaMarcheView.vue'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/accueil' },

  {
    path: '/connexion',
    name: 'connexion',
    component: AuthView,
    meta: { publicOnly: true, titre: 'Connexion' },
  },
  {
    path: '/inscription',
    name: 'inscription',
    component: AuthView,
    meta: { publicOnly: true, titre: 'Inscription' },
  },
  {
    path: '/mot-de-passe-oublie',
    name: 'mot-de-passe-oublie',
    component: MotDePasseOublieView,
    meta: { publicOnly: true, titre: 'Mot de passe oublié' },
  },
  {
    path: '/verification-email',
    name: 'verification-email',
    component: VerificationEmailView,
    meta: { verification: true, titre: 'Vérification de l’adresse e-mail' },
  },

  {
    path: '/',
    component: AppLayout,
    children: [
      {
        path: 'accueil',
        name: 'accueil',
        component: AccueilView,
        meta: { requiresAuth: true, titre: 'Accueil' },
      },
      {
        path: 'annonces/:id',
        name: 'fiche-annonce',
        component: DetailView,
        meta: { requiresAuth: true, titre: 'Annonce' },
      },
      {
        path: 'publier',
        name: 'publier',
        component: PublierView,
        meta: { requiresAuth: true, titre: 'Publier' },
      },
      {
        path: 'annonces/:id/modifier',
        name: 'modifier-annonce',
        component: PublierView,
        meta: { requiresAuth: true, titre: 'Modifier l’annonce' },
      },
      {
        path: 'mes-annonces',
        name: 'mes-annonces',
        component: MesAnnoncesView,
        meta: { requiresAuth: true, titre: 'Mes annonces' },
      },
      {
        path: 'favoris',
        name: 'favoris',
        component: FavorisView,
        meta: { requiresAuth: true, titre: 'Favoris' },
      },
      {
        path: 'profil',
        name: 'profil',
        component: ProfilView,
        meta: { requiresAuth: true, titre: 'Profil' },
      },
      {
        path: 'profil/modifier',
        name: 'modifier-profil',
        component: EditProfilView,
        meta: { requiresAuth: true, titre: 'Modifier le profil' },
      },
      {
        path: 'notifications',
        name: 'notifications',
        component: NotificationsView,
        meta: { requiresAuth: true, titre: 'Notifications' },
      },
      {
        path: 'comment-ca-marche',
        name: 'comment-ca-marche',
        component: CommentCaMarcheView,
        meta: { requiresAuth: true, titre: 'Comment fonctionne Dealio ?' },
      },
    ],
  },

  { path: '/:pathMatch(.*)*', redirect: '/accueil' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach(async (to: RouteLocationNormalized) => {
  const auth = useAuthStore()
  await auth.attendreSession()

  if (auth.estConnecte && !auth.estEmailVerifie && to.name !== 'verification-email') {
    return { name: 'verification-email' }
  }

  if (to.name === 'verification-email') {
    if (!auth.estConnecte) return { name: 'connexion' }
    if (auth.estEmailVerifie) return { name: 'accueil' }
  }

  if (to.meta.requiresAuth && !auth.estConnecte) {
    return {
      name: 'connexion',
      query: { redirection: to.fullPath },
    }
  }

  if (to.meta.publicOnly && auth.estConnecte) {
    return { name: auth.estEmailVerifie ? 'accueil' : 'verification-email' }
  }

  return true
})

export default router
