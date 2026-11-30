<template>
  <div class="selecteur">
    <label :for="id">
      {{ label }}
    </label>
    <span v-if="info">
      {{ info }}
    </span>

    <button
      :id="id"
      type="button"
      class="selecteur__bouton"
      :class="{ 'selecteur__bouton--erreur': Boolean(erreur) }"
      aria-haspopup="dialog"
      :aria-expanded="ouvert"
      @click="ouvert = true"
    >
      <ion-icon
        v-if="icone"
        :icon="icone"
        class="selecteur__icone"
      />
      <span :class="{ 'selecteur__placeholder': !selection }">
        {{ selection?.libelle ?? 'Choisir une valeur' }}
      </span>
      <ion-icon
        :icon="chevronDownOutline"
        class="selecteur__icone"
      />
    </button>

    <p
      v-if="erreur"
      class="selecteur__erreur"
      role="alert"
    >
      {{ erreur }}
    </p>

    <ion-modal
      :is-open="ouvert"
      :initial-breakpoint="0.6"
      :breakpoints="[0, 0.6, 0.9]"
      @did-dismiss="fermer"
    >
      <ion-content>
        <ion-searchbar
          v-if="avecRecherche"
          v-model="recherche"
          placeholder="Rechercher"
        />
        <ion-list lines="full">
          <ion-item
            v-for="o in affichees"
            :key="o.valeur"
            button
            @click="choisir(o)"
          >
            <ion-label>
              {{ o.libelle }}
              <p v-if="o.detail">
                {{ o.detail }}
              </p>
            </ion-label>
          </ion-item>
        </ion-list>
      </ion-content>
    </ion-modal>
  </div>
</template>

<script setup lang="ts" generic="T extends string">
import { IonContent, IonIcon, IonItem, IonLabel, IonList, IonModal, IonSearchbar } from '@ionic/vue'
import { chevronDownOutline } from 'ionicons/icons'
import { computed, ref } from 'vue'
import './selecteurFeuille.css'
import type { OptionSelecteur } from '@/types/selecteur'
import { normaliserTexte } from '@/utils/texte'

const props = withDefaults(defineProps<{
  id?: string
  modelValue: T | null
  options: OptionSelecteur<T>[]
  label: string
  info?: string
  icone?: string
  avecRecherche?: boolean
  erreur?: string | null
}>(), {
  id: undefined,
  info: undefined,
  icone: undefined,
  avecRecherche: false,
  erreur: null,
})

const emit = defineEmits<{ 'update:modelValue': [valeur: T] }>()
const ouvert = ref(false)
const recherche = ref('')
const selection = computed(() => props.options.find((o) => o.valeur === props.modelValue))
const affichees = computed(() => {
  const terme = normaliserTexte(recherche.value)
  const correspond = (o: OptionSelecteur<T>) => normaliserTexte(`${o.libelle} ${o.detail ?? ''}`).includes(terme)

  return props.options.filter(correspond)
})

function choisir(option: OptionSelecteur<T>): void {
  emit('update:modelValue', option.valeur)
  fermer()
}

function fermer(): void {
  ouvert.value = false
  recherche.value = ''
}
</script>
