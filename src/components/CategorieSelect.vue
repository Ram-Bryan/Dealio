<template>
  <div class="categorie-field">
    <label>Catégorie</label>
    <div class="categorie-select-wrap">
      <ion-select
        :value="modelValue"
        placeholder="Choisir une catégorie"
        interface="action-sheet"
        :disabled="chargement || Boolean(erreurCharge)"
        ok-text="Choisir"
        class="categorie-select"
        @ion-change="$emit('update:modelValue', String($event.detail.value ?? '') || null)"
      >
        <ion-select-option v-for="categorie in categories" :key="categorie.id" :value="categorie.id">
          {{ categorie.libelle }}
        </ion-select-option>
      </ion-select>
      <ion-icon :icon="chevronDownOutline" class="categorie-chevron" />
    </div>
    <p v-if="chargement" class="categorie-state">Chargement des catégories…</p>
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

defineProps<{ modelValue: string | null }>()
defineEmits<{ 'update:modelValue': [value: string | null] }>()
const categories = ref<AvecId<Categorie>[]>([])
const chargement = ref(true)
const erreurCharge = ref('')

onMounted(async () => {
  try { categories.value = await listerCategories() }
  catch (error) { erreurCharge.value = messageErreurClient(error, 'Impossible de charger les catégories') }
  finally { chargement.value = false }
})
</script>

<style scoped>
.categorie-field { display:grid; gap:7px; margin-bottom:16px; }
.categorie-field label { font-size:13px; font-weight:600; color:#4b5563; }
.categorie-select-wrap { position:relative; height:48px; border:1.5px solid var(--app-field-border); border-radius:var(--app-radius); background:var(--app-field-background); display:flex; align-items:center; box-sizing:border-box; }
@media (hover:hover) { .categorie-select-wrap:hover { background:var(--app-field-background-hover); border-color:var(--app-field-border-hover); } }
.categorie-select-wrap:focus-within { background:var(--app-field-background-hover); border-color:var(--ion-color-primary); box-shadow:var(--app-field-focus-shadow); }
.categorie-select { width:100%; height:100%; --border-width:0; --highlight-height:0; --padding-start:14px; --padding-end:38px; --placeholder-color:#9ca3af; --placeholder-opacity:.72; }
.categorie-select::part(icon) { display:none; }
.categorie-chevron { position:absolute; right:12px; top:50%; transform:translateY(-50%); font-size:16px; color:#9ca3af; pointer-events:none; }
.categorie-state { margin:0; font-size:12px; color:#9ca3af; }
.categorie-error { margin:0; font-size:12px; color:var(--ion-color-danger); }
</style>
