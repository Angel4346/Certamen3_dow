<script setup lang="ts">
const route = useRoute()
import { Icon } from '@iconify/vue'
const isActive = (to: String) => route.path === to

const navLinks = [
    { label: 'Inicio', to: '/' },
    { label: 'Mis eventos', to: '/Mis-eventos' },
    { label: 'Iniciar Sesión', to: '/iniciar-sesion' },
]

</script>
<template>
  <div class="min-h-screen bg-white flex flex-col bg-brand-gradient">
    <header class="bg-linear-to-r from-[#38286F] to-[#4E2E9B] text-white shadow-md">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <!-- Logo -->
        <div class="flex items-center gap-2">
          <span class="text-2xl"><Icon icon="lucide:calendar" /></span>
          <h1 class="text-xl font-bold">Smart Events</h1>
        </div>

        <!-- Menú -->
        <ul class="flex items-center gap-6">
          <li v-for="link in navLinks" :key="link.to">
            <RouterLink
              :to="link.to"
              class="px-4 py-2 rounded-md transition no-underline hover:no-underline"
              :class="[link.label === 'Iniciar Sesión' ? 'bg-[#7C4DFF] hover:bg-[#8F67FF]' 
              : isActive(link.to) ? 'font-semibold' : 'hover:text-gray-300']">{{ link.label }}
            </RouterLink>
          </li>
        </ul>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <slot />
    </main>

    <footer class="bg-[#3D2A73] text-white py-6">
      <div class="text-center text-sm">
        © 2026 Smart Events. Todos los derechos reservados.
      </div>
    </footer>
  </div>
</template>
