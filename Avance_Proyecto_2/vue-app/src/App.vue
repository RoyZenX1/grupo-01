<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <header class="barra">
    <strong>NexoCargo</strong>
    <nav>
      <RouterLink to="/clientes">Clientes</RouterLink>
      <RouterLink to="/cotizaciones">Cotizaciones</RouterLink>
    </nav>
  </header>
  <RouterView />
</template>

<style scoped>
.barra { display: flex; gap: 24px; align-items: center; padding: 12px 24px; background: #233342; color: #fff; }
nav { display: flex; gap: 16px; }
nav a { color: #cbd5e1; text-decoration: none; }
nav a.router-link-active { color: #fff; font-weight: 700; }
</style>