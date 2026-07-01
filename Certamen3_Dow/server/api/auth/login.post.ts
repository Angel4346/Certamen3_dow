import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { email, password } = body

  if (!email || !password) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Email y contraseña requeridos'
    })
  }

  try {
    const usuario = await prisma.usuario.findUnique({
      where: { password }
    })

    if (!usuario || usuario.email !== email) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Credenciales inválidas'
      })
    }

    if (usuario.rol !== 'staff') {
      throw createError({
        statusCode: 403,
        statusMessage: 'Solo los staff pueden acceder'
      })
    }

    // Obtener estadísticas del dashboard
    const eventos = await prisma.evento.findMany()
    const totalEventos = eventos.length
    const totalInscripciones = await prisma.inscrito.count()
    const usuariosStaff = await prisma.usuario.count({
      where: { rol: 'staff' }
    })

    // Próximos 3 eventos
    const proximosEventos = await prisma.evento.findMany({
      take: 3,
      orderBy: { fecha: 'asc' },
      include: {
        inscritos: true
      }
    })

    return {
      usuario: {
        email: usuario.email,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        rol: usuario.rol
      },
      dashboard: {
        totalEventos,
        totalInscripciones,
        usuariosStaff,
        proximosEventos: proximosEventos.map(e => ({
          id: e.id,
          titulo: e.titulo,
          fecha: e.fecha,
          inscritos: e.inscritos.length
        }))
      }
    }
  } catch (error: any) {
    throw error
  }
})
