import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const idParam = getRouterParam(event, 'id')
  const id = Number(idParam)

  if (!id || Number.isNaN(id)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'ID de evento inválido'
    })
  }

  await prisma.inscrito.deleteMany({
    where: {
      eventoId: id
    }
  })

  const eliminado = await prisma.evento.delete({
    where: { id }
  })

  return { success: true, evento: eliminado }
})
