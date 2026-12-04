<template>
  <div class="categorie-field">
    <label>Catégorie</label>
    <div class="categorie-select-wrap" :class="{ 'has-error': Boolean(props.error) }">
      <ion-select
        :value="props.modelValue"
        placeholder="Choisir une catégorie"
        interface="action-sheet"
        :disabled="chargement || Boolean(erreurCharge)"
        ok-text="Choisir"
        class="categorie-select"
        @ion-change="selectionnerCategorie($event.detail.value)"
      >
        <ion-select-option v-for="categorie in categories" :key="categorie.id" :value="categorie.id">
          {{ categorie.libelle }}
        </ion-select-option>
      </ion-select>
      <ion-icon :icon="chevronDownOutline" class="categorie-chevron" />
    </div>
    <p v-if="chargement" class="categorie-state">Chargement des catégories…</p>
    <p v-if="props.error" class="categorie-error">{{ props.error }}</p>
    <p v-if="erreurCharge" class="categorie-error">{{ erreurCharge }}</p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { IonSelect, IonSelectOption, IonIcon } from '@ionic/vue'
import { chevronDownOutline } from 'ionicons/icons'
import { listerCategories } from '@/services/categories'
import type { AvecId } from '@/types/common'
import type { Categorie } from '@/types/categorie'
import { messageErreurClient } from '@/utils/errors'

const props = withDefaults(defineProps<{ modelValue: string | null; error?: string }>(), { error: '' })

const emit = defineEmits<{ 'update:modelValue': [value: string | null]; blur: [] }>()
const categories = ref<AvecId<Categorie>[]>([])
const chargement = ref(true)
const erreurCharge = ref('')

onMounted(async () => {
  try { categories.value = await listerCategories() }
  catch (error) { erreurCharge.value = messageErreurClient(error, 'Impossible de charger les catégories') }
  finally { chargement.value = false }
})

function selectionnerCategorie(valeur: unknown): void {
  const categorie = typeof valeur === 'string' ? valeur : ''
  emit('update:modelValue', categorie || null)
  emit('blur')
}
</script>

<style scoped>
.categorie-field { display:grid; gap:7px; margin-bottom:16px; }
.categorie-field label { font-size:12px; font-weight:700; letter-spacing:.01em; color:var(--ion-text-color); }
.categorie-select-wrap { position:relative; height:52px; border:1.5px solid var(--app-field-border); border-radius:var(--app-radius-sm); background:var(--app-field-background); display:flex; align-items:center; box-sizing:border-box; }
@media (hover:hover) { .categorie-select-wrap:hover { background:var(--app-field-background-hover); border-color:var(--app-field-border-hover); } }
.categorie-select-wrap:focus-within { background:var(--app-surface); border-color:var(--ion-color-primary); box-shadow:var(--app-field-focus-shadow); }
.categorie-select { width:100%; height:100%; --border-width:0; --highlight-height:0; --padding-start:14px; --padding-end:38px; --placeholder-color:var(--app-text-muted); --placeholder-opacity:.72; }
.categorie-select::part(icon) { display:none; }
.categorie-chevron { position:absolute; right:12px; top:50%; transform:translateY(-50%); font-size:16px; color:var(--app-text-muted); pointer-events:none; }
.categorie-state { margin:0; font-size:12px; color:var(--app-text-muted); }
.categorie-error { margin:0; font-size:12px; color:var(--ion-color-danger); }
.categorie-select-wrap.has-error { border-color: var(--ion-color-danger); }
</style>
