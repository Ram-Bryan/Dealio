<template>
  <div class="groupe">
    <div class="separateur">
      <span />
      <p>ou continuer avec</p>
      <span />
    </div>
    <ConnexionGoogle />
  </div>
</template>
<script setup lang="ts">
import ConnexionGoogle from '@/components/inscription/ConnexionGoogle.vue'
</script>
<style scoped>
.groupe { display: grid; gap: 8px; }
.separateur { display: flex; align-items: center; gap: 8px; }
.separateur span { flex: 1; height: 1px; background: var(--app-border); opacity: 0.4; }
.separateur p { margin: 0; color: var(--app-outline); font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
</style>
