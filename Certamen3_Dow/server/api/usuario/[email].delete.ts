import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const email = getRouterParam(event, 'email')

  if (!email) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Email is required'
    })
  }

  return await prisma.usuario.delete({
    where: { email }
  })
})