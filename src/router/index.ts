import { createRouter, createWebHistory } from '@ionic/vue-router'
import type { RouteLocationNormalized, RouteRecordRaw } from 'vue-router'

import { useAuthStore } from '@/stores/auth'
import AppLayout from '@/layouts/AppLayout.vue'
import AuthView from '@/views/AuthView.vue'
import MotDePasseOublieView from '@/views/MotDePasseOublieView.vue'
import AccueilView from '@/views/AccueilView.vue'
import DetailView from '@/views/DetailView.vue'
import PublierView from '@/views/PublierView.vue'
import MesAnnoncesView from '@/views/MesAnnoncesView.vue'
import FavorisView from '@/views/FavorisView.vue'
import ProfilView from '@/views/ProfilView.vue'
import EditProfilView from '@/views/EditProfilView.vue'
import NotificationsView from '@/views/NotificationsView.vue'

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

  if (to.meta.requiresAuth && !auth.estConnecte) {
    return {
      name: 'connexion',
      query: { redirection: to.fullPath },
    }
  }

  if (to.meta.publicOnly && auth.estConnecte) {
    return { name: 'accueil' }
  }

  return true
})

export default router
