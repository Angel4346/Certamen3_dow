<script setup lang="ts">
import { computed, ref, reactive } from 'vue'
import { Icon } from '@iconify/vue'
import type { Evento } from '../types/evento'
import type { Inscrito } from '../types/inscrito'
import type { Usuario } from '../types/usuario'

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const pending = ref(false)
const errorMensaje = ref('')
const usuarioAutenticado = ref<any>(null)
const dashboard = ref<any>(null)
const eventosAdmin = ref<Evento[]>([])
const inscripciones = ref<Inscrito[]>([])
const staffUsuarios = ref<Usuario[]>([])
const filtroInscripciones = ref('')
const filtroStaff = ref('')
const activeSection = ref<'dashboard' | 'inscripciones' | 'staff'>('dashboard')
const inscripcionesFiltradas = computed(() => {
  const filtro = filtroInscripciones.value.trim().toLowerCase()
  if (!filtro) return inscripciones.value

  return inscripciones.value.filter((inscrito) => {
    return (
      inscrito.nombre.toLowerCase().includes(filtro) ||
      inscrito.apellido.toLowerCase().includes(filtro) ||
      inscrito.email.toLowerCase().includes(filtro) ||
      inscrito.evento?.titulo.toLowerCase().includes(filtro)
    )
  })
})
const staffFiltrados = computed(() => {
  const filtro = filtroStaff.value.trim().toLowerCase()
  if (!filtro) return staffUsuarios.value

  return staffUsuarios.value.filter((usuario) => {
    return (
      usuario.nombre.toLowerCase().includes(filtro) ||
      usuario.apellido.toLowerCase().includes(filtro) ||
      usuario.email.toLowerCase().includes(filtro)
    )
  })
})
const mostrarFormularioCrear = ref(false)
const crearEvento = reactive({
  titulo: '',
  fecha: '',
  lugar: '',
  valor: '',
  imagen: ''
})
const nuevoStaff = reactive({
  nombre: '',
  apellido: '',
  email: '',
  password: '',
  rol: 'staff' as const
})
const mensajeEvento = ref('')
const errorEvento = ref('')
const mensajeStaff = ref('')
const errorStaff = ref('')

function toggleShow() {
  showPassword.value = !showPassword.value
}

const cargarEventos = async () => {
  try {
    eventosAdmin.value = await $fetch<Evento[]>('/api/evento')
  } catch (error) {
    console.error('Error cargando eventos:', error)
    eventosAdmin.value = []
  }
}

const cargarInscripciones = async () => {
  try {
    inscripciones.value = await $fetch<Inscrito[]>('/api/inscrito')
  } catch (error) {
    console.error('Error cargando inscripciones:', error)
    inscripciones.value = []
  }
}

const seleccionarSeccion = async (seccion: 'dashboard' | 'inscripciones' | 'staff') => {
  activeSection.value = seccion
  if (seccion === 'inscripciones') {
    await cargarInscripciones()
  }
  if (seccion === 'staff') {
    await cargarStaff()
  }
}

const cargarStaff = async () => {
  try {
    const usuarios = await $fetch<Usuario[]>('/api/usuario')
    staffUsuarios.value = usuarios.filter((usuario) => usuario.rol === 'staff')
  } catch (error) {
    console.error('Error cargando staff:', error)
    staffUsuarios.value = []
  }
}

const crearNuevoStaff = async () => {
  if (!nuevoStaff.nombre || !nuevoStaff.apellido || !nuevoStaff.email || !nuevoStaff.password) {
    errorStaff.value = 'Completa todos los campos del formulario'
    mensajeStaff.value = ''
    return
  }

  pending.value = true
  errorStaff.value = ''
  mensajeStaff.value = ''

  try {
    await $fetch('/api/usuario', {
      method: 'POST',
      body: {
        nombre: nuevoStaff.nombre,
        apellido: nuevoStaff.apellido,
        email: nuevoStaff.email,
        password: nuevoStaff.password,
        rol: nuevoStaff.rol
      }
    })

    mensajeStaff.value = 'Cuenta staff creada correctamente'
    nuevoStaff.nombre = ''
    nuevoStaff.apellido = ''
    nuevoStaff.email = ''
    nuevoStaff.password = ''
    await cargarStaff()
  } catch (error: any) {
    console.error('Error creando staff:', error)
    errorStaff.value = error.data?.message || 'No se pudo crear la cuenta. Intenta nuevamente.'
  } finally {
    pending.value = false
  }
}

const eliminarStaff = async (email: string) => {
  const confirmacion = confirm('¿Estás seguro de que deseas eliminar esta cuenta staff?')
  if (!confirmacion) return

  pending.value = true
  errorStaff.value = ''
  mensajeStaff.value = ''

  try {
    await $fetch(`/api/usuario/${encodeURIComponent(email)}`, { method: 'DELETE' })
    mensajeStaff.value = 'Cuenta staff eliminada correctamente'
    await cargarStaff()
  } catch (error: any) {
    console.error('Error eliminando staff:', error)
    errorStaff.value = 'No se pudo eliminar la cuenta staff. Intenta nuevamente.'
  } finally {
    pending.value = false
  }
}

const eliminarInscripcion = async (id: number) => {
  const confirmacion = confirm('¿Estás seguro de que deseas eliminar esta inscripción?')
  if (!confirmacion) return

  pending.value = true
  errorEvento.value = ''
  mensajeEvento.value = ''

  try {
    await $fetch(`/api/inscrito/${id}`, { method: 'DELETE' })
    mensajeEvento.value = 'Inscripción eliminada correctamente'
    await cargarInscripciones()
  } catch (error: any) {
    console.error('Error eliminando inscripción:', error)
    errorEvento.value = 'No se pudo eliminar la inscripción. Intenta nuevamente.'
  } finally {
    pending.value = false
  }
}

const iniciarSesion = async () => {
  if (!email.value || !password.value) {
    errorMensaje.value = 'Por favor completa todos los campos'
    return
  }

  pending.value = true
  errorMensaje.value = ''

  try {
    const response = await $fetch('/api/auth/login', {
      method: 'POST',
      body: {
        email: email.value,
        password: password.value
      }
    })

    usuarioAutenticado.value = response.usuario
    dashboard.value = response.dashboard
    await cargarEventos()
  } catch (error: any) {
    errorMensaje.value = error.data?.message || 'Error al iniciar sesión'
    usuarioAutenticado.value = null
    dashboard.value = null
  } finally {
    pending.value = false
  }
}

const cerrarSesion = () => {
  usuarioAutenticado.value = null
  dashboard.value = null
  eventosAdmin.value = []
  inscripciones.value = []
  staffUsuarios.value = []
  filtroInscripciones.value = ''
  filtroStaff.value = ''
  email.value = ''
  password.value = ''
  errorMensaje.value = ''
  mensajeEvento.value = ''
  errorEvento.value = ''
  mensajeStaff.value = ''
  errorStaff.value = ''
  mostrarFormularioCrear.value = false
  activeSection.value = 'dashboard'
}

const crearNuevoEvento = async () => {
  if (!crearEvento.titulo || !crearEvento.fecha || !crearEvento.lugar || !crearEvento.valor) {
    errorEvento.value = 'Completa todos los campos del formulario'
    mensajeEvento.value = ''
    return
  }

  pending.value = true
  errorEvento.value = ''
  mensajeEvento.value = ''

  try {
    await $fetch('/api/evento', {
      method: 'POST',
      body: {
        titulo: crearEvento.titulo,
        fecha: crearEvento.fecha,
        lugar: crearEvento.lugar,
        valor: crearEvento.valor,
        imagen: crearEvento.imagen || null
      }
    })
    mensajeEvento.value = 'Evento creado correctamente'
    crearEvento.titulo = ''
    crearEvento.fecha = ''
    crearEvento.lugar = ''
    crearEvento.valor = ''
    crearEvento.imagen = ''
    mostrarFormularioCrear.value = false
    await cargarEventos()
  } catch (error: any) {
    console.error('Error creando evento:', error)
    errorEvento.value = 'No se pudo crear el evento. Intenta nuevamente.'
  } finally {
    pending.value = false
  }
}

const eliminarEvento = async (id: number) => {
  const confirmacion = confirm('¿Estás seguro de que deseas eliminar este evento?')
  if (!confirmacion) return

  pending.value = true
  errorEvento.value = ''
  mensajeEvento.value = ''

  try {
    await $fetch(`/api/evento/${id}`, { method: 'DELETE' })
    mensajeEvento.value = 'Evento eliminado correctamente'
    await cargarEventos()
  } catch (error: any) {
    console.error('Error eliminando evento:', error)
    errorEvento.value = 'No se pudo eliminar el evento. Intenta nuevamente.'
  } finally {
    pending.value = false
  }
}

const formatearFecha = (fecha: string | Date) => {
  const date = new Date(fecha)
  return date.toLocaleDateString('es-CL', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const obtenerImagenEvento = (titulo: string): string => {
  const imagenes: Record<string, string> = {
    'Concierto': '/img/Concierto.JPG',
    'Stand': '/img/ShowStand-Up.JPG',
    'Cine': '/img/CineAlAire.JPG',
    'Acuarela': '/img/Acuarela.jpg',
    'orquesta': '/img/Orquesta.jpg',
  }

  for (const [clave, ruta] of Object.entries(imagenes)) {
    if (titulo.toLowerCase().includes(clave.toLowerCase())) {
      return ruta
    }
  }
  return '/img/default.jpg'
}
</script>

<template>
  <!-- Pantalla de Login -->
  <div v-if="!usuarioAutenticado" class="h-screen flex items-center justify-center px-2 bg-gray-50">
    <div class="w-full max-w-sm bg-white rounded-2xl shadow-xl p-8">
      <h1 class="text-3xl font-bold text-center text-gray-900">Iniciar Sesión</h1>
      <p class="text-center text-sm text-gray-500 mt-3 mb-6">Accede al panel de administración</p>

      <form @submit.prevent="iniciarSesion" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700">Email</label>
          <input
            v-model="email"
            type="email"
            placeholder="staff@gmail.com"
            class="mt-2 block w-full px-4 py-3 border border-violet-300 bg-violet-50 rounded-lg shadow-sm placeholder-gray-400 text-gray-400 text-base focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-600"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700">Contraseña</label>
          <div class="relative mt-1">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Ingresa tu contraseña"
              class="block w-full px-4 py-3 border border-gray-200 shadow-2xl rounded-lg placeholder-gray-400 text-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-violet-500"
            />
            <button type="button" @click="toggleShow" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <Icon :icon="showPassword ? 'lucide:eye' : 'lucide:eye-off'" class="text-xl" />
            </button>
          </div>
        </div>

        <button :disabled="pending" type="submit" class="w-full mt-4 bg-linear-to-r from-violet-500 to-violet-600 text-white py-3 rounded-lg text-base font-semibold hover:from-violet-600 hover:to-violet-700 transition disabled:opacity-50 disabled:cursor-not-allowed">
          {{ pending ? 'Iniciando...' : 'Iniciar Sesión' }}
        </button>
      </form>

      <p v-if="errorMensaje" class="text-red-500 text-sm mt-4 text-center">{{ errorMensaje }}</p>
      <p class="text-center text-sm text-gray-500 mt-4">¿No tienes cuenta? Contacta al administrador.</p>
    </div>
  </div>

  <!-- Dashboard -->
  <div v-else class="min-h-screen bg-gray-200 rounded-2xl">
    <div class="flex rounded-2xl overflow-hidden">
      <!-- Sidebar -->
      <div class="w-48 bg-slate-900 shadow-2xl text-white min-h-screen p-6 flex flex-col">
        <h2 class="text-xl font-bold mb-8">Smart Events</h2>
        <nav class="space-y-4">
          <div
            @click="seleccionarSeccion('dashboard')"
            :class="['flex items-center gap-3 p-3 rounded-lg cursor-pointer', activeSection === 'dashboard' ? 'bg-slate-800' : 'hover:bg-slate-800']"
          >
            <Icon icon="tabler:calendar-event" />
            <span>Dashboard</span>
          </div>
          <div
            @click="seleccionarSeccion('inscripciones')"
            :class="['flex items-center gap-3 p-3 rounded-lg cursor-pointer', activeSection === 'inscripciones' ? 'bg-slate-800' : 'hover:bg-slate-800']"
          >
            <Icon icon="mdi:account-box" />
            <span>Inscripciones</span>
          </div>
          <div
            @click="seleccionarSeccion('staff')"
            :class="['flex items-center gap-3 p-3 rounded-lg cursor-pointer', activeSection === 'staff' ? 'bg-slate-800' : 'hover:bg-slate-800']"
          >
            <Icon icon="mdi:account" />
            <span>Staff</span>
          </div>
        </nav>
        <button @click="cerrarSesion" class="mt-auto w-full flex items-center gap-3 p-3 hover:bg-slate-800 rounded-lg cursor-pointer text-sm">
          <Icon icon="lucide:door-open" />
          <span>Cerrar Sesión</span>
        </button>
      </div>

      <div class="flex-1">
        <!-- Top Bar -->
        <div class="bg-white shadow-sm p-6 flex items-center justify-between">
          <h1 class="text-2xl font-bold text-gray-900">Dashboard</h1>
          <div class="flex items-center gap-4">
            <span class="text-gray-700">{{ usuarioAutenticado?.nombre }} {{ usuarioAutenticado?.apellido }}</span>
            <div class="w-10 h-10 flex justify-center items-center bg-violet-600 rounded-full">
              <Icon icon="mdi:account" class="text-white text-xl" />
            </div>
          </div>
        </div>

        <!-- Content -->
        <div class="p-8">
          <div v-if="activeSection === 'dashboard'">
            <h2 class="text-lg text-gray-600 mb-6">Resumen general del sistema</h2>

            <!-- Stats Cards -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div class="bg-white rounded-xl shadow p-6">
                <h3 class="text-gray-600 text-sm font-medium">Eventos</h3>
                <p class="text-3xl font-bold text-gray-900 mt-2">{{ dashboard?.totalEventos }}</p>
                <p class="text-gray-500 text-sm mt-1">Eventos publicados</p>
              </div>

              <div class="bg-white rounded-xl shadow p-6">
                <h3 class="text-gray-600 text-sm font-medium">Inscripciones</h3>
                <p class="text-3xl font-bold text-gray-900 mt-2">{{ dashboard?.totalInscripciones }}</p>
                <p class="text-gray-500 text-sm mt-1">Total de inscripciones</p>
              </div>

              <div class="bg-white rounded-xl shadow p-6">
                <h3 class="text-gray-600 text-sm font-medium">Usuarios Staff</h3>
                <p class="text-3xl font-bold text-gray-900 mt-2">{{ dashboard?.usuariosStaff }}</p>
                <p class="text-gray-500 text-sm mt-1">Cuentas de staff</p>
              </div>

              <div class="bg-white rounded-xl shadow p-6">
                <h3 class="text-gray-600 text-sm font-medium">Próximos Eventos</h3>
                <p class="text-3xl font-bold text-gray-900 mt-2">{{ dashboard?.proximosEventos?.length || 0 }}</p>
                <p class="text-gray-500 text-sm mt-1">En los próximos meses</p>
              </div>
            </div>

            <!-- Gestión de eventos -->
            <div class="bg-white rounded-xl shadow p-6 mb-8">
              <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 class="text-lg font-semibold text-gray-900">Gestión de Eventos</h3>
                  <p class="text-sm text-gray-500">Agrega nuevos eventos o elimina los que ya no necesitas.</p>
                </div>
                <button
                  @click="mostrarFormularioCrear = !mostrarFormularioCrear"
                  class="inline-flex items-center justify-center rounded-full bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
                >
                  {{ mostrarFormularioCrear ? 'Ocultar formulario' : 'Crear evento' }}
                </button>
              </div>

              <div v-if="mensajeEvento" class="mt-4 rounded-2xl bg-emerald-100 px-4 py-3 text-sm text-emerald-700">{{ mensajeEvento }}</div>
              <div v-if="errorEvento" class="mt-4 rounded-2xl bg-red-100 px-4 py-3 text-sm text-red-700">{{ errorEvento }}</div>

              <div v-if="mostrarFormularioCrear" class="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <form @submit.prevent="crearNuevoEvento" class="grid gap-4 lg:grid-cols-2">
                  <div>
                    <label class="block text-sm font-medium text-gray-700">Título</label>
                    <input v-model="crearEvento.titulo" type="text" placeholder="Ej. Concierto Matinal" class="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-700 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100" />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700">Fecha y hora</label>
                    <input v-model="crearEvento.fecha" type="datetime-local" class="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-700 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100" />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700">Lugar</label>
                    <input v-model="crearEvento.lugar" type="text" placeholder="Auditorio Central" class="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-700 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100" />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700">Valor</label>
                    <input v-model="crearEvento.valor" type="text" placeholder="$15.000" class="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-700 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100" />
                  </div>
                  <div class="lg:col-span-2">
                    <label class="block text-sm font-medium text-gray-700">Imagen (URL)</label>
                    <input v-model="crearEvento.imagen" type="text" placeholder="Opcional: /img/Concierto.JPG" class="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-700 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100" />
                  </div>
                  <div class="lg:col-span-2 flex flex-col gap-3 sm:flex-row sm:justify-end">
                    <button type="button" @click="mostrarFormularioCrear = false" class="rounded-2xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50">Cancelar</button>
                    <button type="submit" :disabled="pending" class="rounded-2xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60">{{ pending ? 'Guardando...' : 'Guardar evento' }}</button>
                  </div>
                </form>
              </div>

              <div class="mt-6 overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200 text-sm text-left text-gray-600">
                  <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th class="px-4 py-3">Evento</th>
                      <th class="px-4 py-3">Fecha</th>
                      <th class="px-4 py-3">Lugar</th>
                      <th class="px-4 py-3">Valor</th>
                      <th class="px-4 py-3">Inscritos</th>
                      <th class="px-4 py-3">Acciones</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100 bg-white">
                    <tr v-for="evento in eventosAdmin" :key="evento.id">
                      <td class="px-4 py-4 font-medium text-slate-900">{{ evento.titulo }}</td>
                      <td class="px-4 py-4 text-slate-600">{{ formatearFecha(evento.fecha) }}</td>
                      <td class="px-4 py-4 text-slate-600">{{ evento.lugar }}</td>
                      <td class="px-4 py-4 text-slate-600">{{ evento.valor }}</td>
                      <td class="px-4 py-4 text-slate-600">{{ evento.inscritos?.length ?? 0 }}</td>
                      <td class="px-4 py-4">
                        <button @click="eliminarEvento(evento.id)" class="rounded-full bg-red-500 px-4 py-2 text-white transition hover:bg-red-600">Eliminar</button>
                      </td>
                    </tr>
                    <tr v-if="eventosAdmin.length === 0">
                      <td colspan="6" class="px-4 py-6 text-center text-slate-500">No hay eventos registrados.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Próximos Eventos -->
            <div class="bg-white rounded-xl shadow p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-6">Próximos Eventos</h3>
              <div class="space-y-4">
                <div v-for="evento in dashboard?.proximosEventos" :key="evento.id" class="flex items-center gap-4 pb-4 border-b last:border-b-0">
                  <img :src="obtenerImagenEvento(evento.titulo)" :alt="evento.titulo" class="w-16 h-16 rounded-lg object-cover" />
                  <div class="flex-1">
                    <h4 class="font-semibold text-gray-900">{{ evento.titulo }}</h4>
                    <p class="text-sm text-gray-500"><Icon icon="lucide:calendar" /> {{ formatearFecha(evento.fecha) }}</p>
                  </div>
                  <div class="text-right">
                    <p class="font-semibold text-gray-900">{{ evento.inscritos }} inscritos</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-else-if="activeSection === 'inscripciones'">
            <div class="bg-white rounded-xl shadow p-6 mb-8">
              <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 class="text-lg font-semibold text-gray-900">Inscripciones</h2>
                  <p class="text-sm text-gray-500">Listado de usuarios inscritos y opciones para eliminarlos.</p>
                </div>
                <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input
                    v-model="filtroInscripciones"
                    type="text"
                    placeholder="Buscar por nombre, email o evento"
                    class="rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-700 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100"
                  />
                </div>
              </div>

              <div v-if="mensajeEvento" class="mt-4 rounded-2xl bg-emerald-100 px-4 py-3 text-sm text-emerald-700">{{ mensajeEvento }}</div>
              <div v-if="errorEvento" class="mt-4 rounded-2xl bg-red-100 px-4 py-3 text-sm text-red-700">{{ errorEvento }}</div>

              <div class="mt-6 overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200 text-sm text-left text-gray-600">
                  <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th class="px-4 py-3">Nombre</th>
                      <th class="px-4 py-3">Email</th>
                      <th class="px-4 py-3">Evento</th>
                      <th class="px-4 py-3">Acciones</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100 bg-white">
                    <tr v-for="inscrito in inscripcionesFiltradas" :key="inscrito.id">
                      <td class="px-4 py-4 font-medium text-slate-900">{{ inscrito.nombre }} {{ inscrito.apellido }}</td>
                      <td class="px-4 py-4 text-slate-600">{{ inscrito.email }}</td>
                      <td class="px-4 py-4 text-slate-600">{{ inscrito.evento?.titulo || 'Sin evento' }}</td>
                      <td class="px-4 py-4">
                        <button @click="eliminarInscripcion(inscrito.id)" class="rounded-full bg-red-500 px-4 py-2 text-white transition hover:bg-red-600">Eliminar</button>
                      </td>
                    </tr>
                    <tr v-if="inscripcionesFiltradas.length === 0">
                      <td colspan="4" class="px-4 py-6 text-center text-slate-500">No hay inscripciones para mostrar.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <div v-else-if="activeSection === 'staff'">
            <div class="bg-white rounded-xl shadow p-6 mb-8">
              <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 class="text-lg font-semibold text-gray-900">Staff</h2>
                  <p class="text-sm text-gray-500">Gestiona cuentas de staff: crea nuevas o elimina las existentes.</p>
                </div>
                <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input
                    v-model="filtroStaff"
                    type="text"
                    placeholder="Buscar por nombre o email"
                    class="rounded-2xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-700 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100"
                  />
                </div>
              </div>

              <div v-if="mensajeStaff" class="mt-4 rounded-2xl bg-emerald-100 px-4 py-3 text-sm text-emerald-700">{{ mensajeStaff }}</div>
              <div v-if="errorStaff" class="mt-4 rounded-2xl bg-red-100 px-4 py-3 text-sm text-red-700">{{ errorStaff }}</div>

              <div class="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-6">
                <h3 class="text-base font-semibold text-gray-900 mb-4">Agregar nuevo staff</h3>
                <form @submit.prevent="crearNuevoStaff" class="grid gap-4 lg:grid-cols-2">
                  <div>
                    <label class="block text-sm font-medium text-gray-700">Nombre</label>
                    <input v-model="nuevoStaff.nombre" type="text" placeholder="Ej. María" class="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-700 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100" />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700">Apellido</label>
                    <input v-model="nuevoStaff.apellido" type="text" placeholder="Ej. González" class="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-700 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100" />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700">Email</label>
                    <input v-model="nuevoStaff.email" type="email" placeholder="staff@smartvents.cl" class="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-700 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100" />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700">Contraseña</label>
                    <input v-model="nuevoStaff.password" type="password" placeholder="6 caracteres" class="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-gray-700 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100" />
                  </div>
                  <div class="lg:col-span-2 flex justify-end gap-3">
                    <button type="submit" :disabled="pending" class="rounded-2xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60">{{ pending ? 'Guardando...' : 'Crear staff' }}</button>
                  </div>
                </form>
              </div>

              <div class="mt-6 overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200 text-sm text-left text-gray-600">
                  <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th class="px-4 py-3">Nombre</th>
                      <th class="px-4 py-3">Email</th>
                      <th class="px-4 py-3">Rol</th>
                      <th class="px-4 py-3">Acciones</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100 bg-white">
                    <tr v-for="usuario in staffFiltrados" :key="usuario.email">
                      <td class="px-4 py-4 font-medium text-slate-900">{{ usuario.nombre }} {{ usuario.apellido }}</td>
                      <td class="px-4 py-4 text-slate-600">{{ usuario.email }}</td>
                      <td class="px-4 py-4 text-slate-600 capitalize">{{ usuario.rol }}</td>
                      <td class="px-4 py-4">
                        <button @click="eliminarStaff(usuario.email)" class="rounded-full bg-red-500 px-4 py-2 text-white transition hover:bg-red-600">Eliminar</button>
                      </td>
                    </tr>
                    <tr v-if="staffFiltrados.length === 0">
                      <td colspan="4" class="px-4 py-6 text-center text-slate-500">No hay cuentas staff para mostrar.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

