import { createRouter, createWebHistory } from '@ionic/vue-router'
import type { RouteLocationNormalized, RouteRecordRaw } from 'vue-router'

import { useAuthStore } from '@/stores/auth'
import AppLayout from '@/layouts/AppLayout.vue'
import ConnexionPage from '@/views/ConnexionPage.vue'
import InscriptionPage from '@/views/InscriptionPage.vue'
import MotDePasseOubliePage from '@/views/MotDePasseOubliePage.vue'
import CompleterProfilPage from '@/views/CompleterProfilPage.vue'
import PlaceholderView from '@/views/PlaceholderView.vue'
import ProfilPage from '@/views/ProfilPage.vue'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/accueil' },

  {
    path: '/connexion',
    name: 'connexion',
    component: ConnexionPage,
    meta: { publicOnly: true, titre: 'Connexion' },
  },
  {
    path: '/inscription',
    name: 'inscription',
    component: InscriptionPage,
    meta: { publicOnly: true, titre: 'Inscription' },
  },
  {
    path: '/mot-de-passe-oublie',
    name: 'mot-de-passe-oublie',
    component: MotDePasseOubliePage,
    meta: { publicOnly: true, titre: 'Mot de passe oublié' },
  },

  {
    path: '/',
    component: AppLayout,
    children: [
      {
        path: 'accueil',
        name: 'accueil',
        component: PlaceholderView,
        props: { titre: 'Accueil' },
        meta: { titre: 'Accueil' },
      },
      {
        path: 'annonces/:id',
        name: 'fiche-annonce',
        component: PlaceholderView,
        props: (route) => ({ titre: `Annonce ${String(route.params.id)}` }),
        meta: { titre: 'Annonce' },
      },
      {
        path: 'publier',
        name: 'publier',
        component: PlaceholderView,
        props: { titre: 'Publier' },
        meta: { requiresAuth: true, titre: 'Publier' },
      },
      {
        path: 'annonces/:id/modifier',
        name: 'modifier-annonce',
        component: PlaceholderView,
        props: (route) => ({ titre: `Modifier l'annonce ${String(route.params.id)}` }),
        meta: { requiresAuth: true, titre: 'Modifier l’annonce' },
      },
      {
        path: 'mes-annonces',
        name: 'mes-annonces',
        component: PlaceholderView,
        props: { titre: 'Mes annonces' },
        meta: { requiresAuth: true, titre: 'Mes annonces' },
      },
      {
        path: 'favoris',
        name: 'favoris',
        component: PlaceholderView,
        props: { titre: 'Favoris' },
        meta: { requiresAuth: true, titre: 'Favoris' },
      },
      {
        path: 'profil',
        name: 'profil',
        component: ProfilPage,
        meta: { requiresAuth: true, titre: 'Profil' },
      },
      {
        path: 'profil/modifier',
        name: 'modifier-profil',
        component: CompleterProfilPage,
        meta: { requiresAuth: true, titre: 'Modifier le profil' },
      },
      {
        path: 'notifications',
        name: 'notifications',
        component: PlaceholderView,
        props: { titre: 'Notifications' },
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

  if (auth.estConnecte && auth.profilIncomplet && to.name !== 'modifier-profil') {
    return {
      name: 'modifier-profil',
      query: { redirect: to.meta.publicOnly ? '/accueil' : to.fullPath },
    }
  }

  if (to.meta.publicOnly && auth.estConnecte) {
    return { name: 'accueil' }
  }

  return true
})

export default router
