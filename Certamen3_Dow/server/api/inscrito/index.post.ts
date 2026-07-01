import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { nombre, apellido, email, eventoId } = body as {
    nombre?: string
    apellido?: string
    email?: string
    eventoId?: number
  }

  if (!email || !eventoId) {
    throw createError({ statusCode: 400, statusMessage: 'email y eventoId requeridos' })
  }

  const nuevo = await prisma.inscrito.create({
    data: {
      nombre: nombre ?? '',
      apellido: apellido ?? '',
      email,
      eventoId: Number(eventoId),
    },
  })

  return nuevo
})
