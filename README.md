# Rental App

Ionic Vue + Capacitor + Firebase.

## Démarrage

    npm install
    cp .env.example .env.local   # remplir les clés Firebase
    npm run dev

## Android (nécessite Android Studio)

    npx cap add android          # une seule fois
    npm run cap:sync
    npm run cap:open

## Architecture

views → composables/stores → services → firebase
