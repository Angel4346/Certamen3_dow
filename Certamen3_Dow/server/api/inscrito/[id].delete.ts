import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const idParam = getRouterParam(event, 'id')
  const id = Number(idParam)

  if (!id || Number.isNaN(id)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'ID de inscripción inválido'
    })
  }

  const eliminado = await prisma.inscrito.delete({
    where: { id }
  })

  return { success: true, inscrito: eliminado }
})
