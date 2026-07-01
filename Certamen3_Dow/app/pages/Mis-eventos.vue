<script setup lang="ts">

import type { Evento } from '../types/evento'

const { data: eventos, pending, } = await useFetch<Evento[]>('/api/evento')

const email = ref('')
const eventosBuscados = ref<Evento[]>([])
pending.value = true
const errorMensaje = ref('')
const busquedaRealizada = ref(false)

const buscarEventos = async () => {
  if (!email.value) {
    errorMensaje.value = 'Por favor ingresa un email'
    return
  }

  pending.value = true
  errorMensaje.value = ''
  busquedaRealizada.value = true

  try {
    const { data } = await useFetch(`/api/evento/${encodeURIComponent(email.value)}`)
    eventosBuscados.value = (data.value as unknown as Evento[]) || []
  } catch (err: any) {
    errorMensaje.value = 'Error al buscar los eventos. Intenta nuevamente.'
    eventosBuscados.value = []
  } finally {
    pending.value = false
  }
}

const formatoFecha = (fecha: string | Date) => {
  const date = new Date(fecha)
  const opciones: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }
  return date.toLocaleDateString('es-ES', opciones)
}

const imagenesPorEvento: Record<string, string> = {
  'Concierto': '/img/Concierto.JPG',
  'Stand': '/img/ShowStand-Up.JPG',
  'Cine': '/img/CineAlAire.JPG',
  'Acuarela': '/img/Acuarela.jpg',
  'orquesta': '/img/Orquesta.jpg'
}

const obtenerImagen = (titulo: string): string => {
  for (const [clave, ruta] of Object.entries(imagenesPorEvento)) {
    if (titulo.toLowerCase().includes(clave.toLowerCase())) {
      return ruta
    }
  }
  return '/img/default.jpg'
}
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 py-8">
    <h1 class="text-4xl font-bold text-center text-gray-800">Mis Eventos</h1>
    <p class="text-center text-gray-500 mt-2">
      Ingresa tu email para ver los eventos en los que estás inscrito
    </p>

    <div class="max-w-3xl mx-auto bg-white rounded-3xl shadow-xl p-6 mt-8">
      <label class="block font-medium mb-2 text-gray-600">Email</label>
      <div class="flex flex-col gap-3 sm:flex-row text-gray-200">
        <input
          v-model="email"
          type="email"
          placeholder="ejemplo@email.com"
          @keyup.enter="buscarEventos"
          class="flex-1 border border-gray-400 rounded-2xl px-4 py-3 text-gray-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none"
        />
        <button
          @click="buscarEventos"
          :disabled="pending"
          class="w-full sm:w-auto bg-violet-600 text-white px-6 py-3 rounded-2xl hover:bg-violet-700 transition shadow-xs hover:shadow-xl disabled:bg-violet-400 disabled:cursor-not-allowed">
          {{ pending ? 'Buscando...' : 'Ver mis eventos' }}
        </button>
      </div>
      <p v-if="errorMensaje" class="text-red-500 mt-2 text-sm">{{ errorMensaje }}</p>
    </div>

    <section class="mt-10">
      <div class="flex items-center justify-center py-3 mb-4">
        <h1 class="text-2xl md:text-2xl font-semibold text-gray-800 text-center leading-tight">
          Eventos en los que estás inscrito
        </h1>
      </div>

      <div v-if="eventosBuscados.length === 0 && busquedaRealizada" class="text-center text-gray-500 py-8">
        <p>No se encontraron eventos para este email.</p>
      </div>

      <div v-else class="space-y-4">
        <div v-for="evento in eventosBuscados" :key="evento.id" class="bg-white rounded-3xl shadow-xl p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-center gap-4">
            <img
              :src="obtenerImagen(evento.titulo)"
              :alt="evento.titulo"
              class="w-28 h-24 rounded-3xl object-cover"
            />
            <h3 class="font-semibold px-2 text-gray-900 text-lg md:text-xl">{{ evento.titulo }}</h3>
          </div>
          <div class="flex-1 px-5 text-md text-gray-500 mt-6 sm:mt-0 flex flex-col sm:flex-row items-center justify-center sm:justify-between text-center space-y-2 sm:space-y-0 leading-relaxed">
            <div class="flex flex-col items-center space-y-2">
              <p>{{ formatoFecha(evento.fecha) }}</p>
              <p>{{ evento.lugar }}</p>
            </div>
            <span class="bg-emerald-200 text-emerald-800 font-semibold px-4 py-2 rounded-2xl text-sm whitespace-nowrap">Inscrito</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

