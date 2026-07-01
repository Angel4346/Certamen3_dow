<script setup lang="ts">
import { Icon } from '@iconify/vue'
import type { Evento } from '../types/evento'

const { data: eventos, pending} = await useFetch<Evento[]>('/api/evento')

const eventoSeleccionado = ref<any | null>(null)

const Images: Record<string, string> = {
  concierto: '/img/Concierto.JPG',
  stand: '/img/ShowStand-Up.JPG',
  acuarela: '/img/Acuarela.jpg',
  cine: '/img/CineAlAire.JPG',
  orquesta: '/img/Orquesta.jpg',
}

const getImage = (titulo: string) => {
  const lowerTitulo = titulo.toLowerCase()
  const found = Object.entries(Images).find(([key]) => lowerTitulo.includes(key))
  return found ? found[1] : '/img/default.jpg'
}

const formatDate = (value: string | Date) => {
  const date = new Date(value)
  return date.toLocaleString('es-CL', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const seleccionarEvento = (evento: any) => {
  eventoSeleccionado.value = evento
}

const inscripcion = reactive({ email: '', nombre: '', apellido: '' })

const VerDetalleInscripcion = async () => {
  if (!eventoSeleccionado.value) return
  pending.value = true

  try {
    const DatosUsuario = {
      email: inscripcion.email,
      nombre: inscripcion.nombre,
      apellido: inscripcion.apellido,
      eventoId: eventoSeleccionado.value.id,
    }

    const creado = await $fetch('/api/inscrito', { method: 'POST', body: DatosUsuario })
    // update local UI
    eventoSeleccionado.value.inscritos = eventoSeleccionado.value.inscritos || []
    eventoSeleccionado.value.inscritos.push(creado)
    // clear form
    inscripcion.email = ''
    inscripcion.nombre = ''
    inscripcion.apellido = ''
    alert('Inscripción guardada')
  } catch (e) {
    console.error(e)
    alert('Error al inscribirse')
  } finally {
    pending.value = false
  }
}
</script>

<template>
    <div class="py-12 sm:py-16">
        <h1 class="text-4xl font-bold text-center text-gray-800">Eventos Disponibles</h1>
        <p class="text-center text-gray-600 mt-3">Descubre y participa en los mejores eventos estudiantiles y culturales</p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8 mb-10">
      <template v-if="eventos && eventos.length">
        <div v-for="evento in eventos" :key="evento.id" class="bg-white rounded-xl shadow-md overflow-hidden">
          <img :src="getImage(evento.titulo)" :alt="evento.titulo" class="w-full h-48 object-cover" />
          <div class="p-4 text-gray-600">
            <h2 class="text-xl text-gray-600 font-semibold">{{ evento.titulo }}</h2>
            <div class="flex items-center gap-2 text-gray-600 text-sm mt-3">
              <span class="bg-gray-200 text-gray-800 px-2 py-1 rounded-md inline-flex items-center gap-2">
                <span class="text-sm"><Icon icon="lucide:calendar" /></span>
                {{ formatDate(evento.fecha) }}
              </span>
            </div>
            <div class="flex items-center gap-2 text-gray-600 text-sm mt-2">
              <span class="bg-gray-200 text-gray-800 px-2 py-1 rounded-md inline-flex items-center gap-2">
                <span class="text-sm"><Icon icon="lucide:map-pin" /></span>
                {{ evento.lugar }}
              </span>
            </div>
            <div class="flex items-center gap-2 text-gray-600 text-sm mt-2">
              <span class="bg-gray-200 text-gray-800 px-2 py-1 rounded-md inline-flex items-center gap-2">
                <span class="text-sm"><Icon icon="lucide:dollar-sign" /></span>
                {{ evento.valor }}
              </span>
            </div>
            <div class="flex items-center gap-2 text-gray-600 text-sm mt-2">
              <span class="bg-gray-200 text-gray-800 px-2 py-1 rounded-md inline-flex items-center gap-2">
                <span class="text-sm"><Icon icon="lucide:users" /></span>
                {{ evento.inscritos?.length ?? 0 }} inscritos
              </span>
            </div>
            <button @click="seleccionarEvento(evento)" class="w-full mt-5 border border-violet-500 rounded-md py-2 text-violet-600 hover:bg-violet-500 hover:text-white transition">
              Ver detalles
            </button>
          </div>
        </div>
      </template>
      <div v-else class="col-span-full text-center text-gray-500">No hay eventos disponibles.</div>
    </div>

    <!-- Panel de detalle con formulario -->
    <div v-if="eventoSeleccionado" class="max-w-5xl mx-auto mt-10 bg-white rounded-3xl shadow-xl overflow-hidden">
      <div class="grid grid-cols-1 lg:grid-cols-2">
        <div class="bg-slate-900/5 p-6 lg:p-8">
          <img :src="getImage(eventoSeleccionado.titulo)" :alt="eventoSeleccionado.titulo" class="w-full h-64 object-cover rounded-3xl" />
          <div class="mt-6">
            <h2 class="text-2xl font-semibold text-gray-900">{{ eventoSeleccionado.titulo }}</h2>
            <p class="text-gray-600 mt-3">{{ eventoSeleccionado.descripcion }}</p>
            <div class="mt-5 space-y-3 text-gray-600 text-sm">
              <p class="flex items-center gap-2"> <Icon icon="lucide:calendar" />{{ formatDate(eventoSeleccionado.fecha) }}</p>
              <p class="flex items-center gap-2"><Icon icon="lucide:map-pin" /> {{ eventoSeleccionado.lugar }}</p>
              <p class="flex items-center gap-2"><Icon icon="lucide:dollar-sign" /> {{ eventoSeleccionado.valor }}</p>
              <p class="flex items-center gap-2"><Icon icon="lucide:users" /> {{ eventoSeleccionado.inscritos?.length ?? 0 }} inscritos</p>
            </div>
          </div>
        </div>

        <div class="p-6 lg:p-8">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">Inscribirse en el evento</p>
              <h3 class="text-xl font-semibold text-gray-900">Completa tus datos para registrarte al evento</h3>
            </div>
            <button @click="eventoSeleccionado = null" class="text-violet-400 hover:text-gray-700">Cerrar</button>
          </div>

          <form @submit.prevent="VerDetalleInscripcion" class="mt-8 space-y-5">
            <div>
              <label class="block text-sm font-medium text-gray-700">Email</label>
              <input v-model="inscripcion.email" type="email" placeholder="ejemplo@correo.com" class="mt-2 block w-full rounded-2xl border border-gray-200 px-4 py-3 text-gray-700 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Nombre</label>
              <input v-model="inscripcion.nombre" type="text" placeholder="Tu nombre" class="mt-2 block w-full rounded-2xl border border-gray-200 px-4 py-3 text-gray-700 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Apellido</label>
              <input v-model="inscripcion.apellido" type="text" placeholder="Tu apellido" class="mt-2 block w-full rounded-2xl border border-gray-200 px-4 py-3 text-gray-700 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none" />
            </div>
            <button :disabled="pending" type="submit" class="w-full rounded-2xl bg-linear-to-r from-violet-600 to-violet-500 px-4 py-3 text-white font-semibold hover:from-violet-700 hover:to-violet-600 transition">
              {{ pending ? 'Guardando...' : 'Inscribirme' }}
            </button>
            <p class="text-xs text-gray-500 text-center">Al inscribirte aceptas los términos y condiciones del evento.</p>
          </form>
        </div>
      </div>
    </div>
</template>