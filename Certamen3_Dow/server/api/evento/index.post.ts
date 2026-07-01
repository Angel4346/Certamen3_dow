import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { titulo, fecha, lugar, valor, imagen } = body as {
    titulo?: string
    fecha?: string
    lugar?: string
    valor?: string
    imagen?: string | null
  }

  if (!titulo || !fecha || !lugar || !valor) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Los campos titulo, fecha, lugar y valor son obligatorios',
    })
  }

  const nuevoEvento = await prisma.evento.create({
    data: {
      titulo,
      fecha: new Date(fecha),
      lugar,
      valor,
      imagen: imagen ?? null,
    },
  })

  return nuevoEvento
})
