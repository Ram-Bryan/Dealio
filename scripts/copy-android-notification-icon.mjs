import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const racine = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = resolve(racine, 'resources/android/drawable/ic_stat_dealio.xml')
const manifesteAndroid = resolve(racine, 'android/app/src/main/AndroidManifest.xml')
const destination = resolve(racine, 'android/app/src/main/res/drawable/ic_stat_dealio.xml')

if (!existsSync(source)) {
	throw new Error(`Source d’icône de notification introuvable : ${source}`)
}
if (!existsSync(manifesteAndroid)) {
	throw new Error('Projet Android absent ou incomplet. Lancez « npx cap add android » avant la synchronisation.')
}

mkdirSync(dirname(destination), { recursive: true })
copyFileSync(source, destination)