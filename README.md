# Dealio

Ionic Vue + Capacitor + Firebase.

## Démarrage

    npm install
    cp .env.example .env.local   # remplir les clés Firebase
    npm run dev

## Android (nécessite Android Studio)

    npx cap add android          # une seule fois
    npm run cap:sync
    npm run cap:open

L’icône des notifications système est conservée dans `resources/android/drawable/` puis copiée dans le projet Android après chaque synchronisation. Après avoir régénéré `android/`, relancez `npm run cap:sync` pour la restaurer.

## Architecture

views → composables/stores → services → firebase
