import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const email = getRouterParam(event, 'email')
  
  if (!email) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Email is required'
    })
  }

  try {
    const eventos = await prisma.evento.findMany({
      where: {
        inscritos: {
          some: {
            email: email
          }
        }
      },
      include: {
        inscritos: true
      },
      orderBy: {
        fecha: 'asc'
      }
    })
    return eventos
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Error fetching events'
    })
  }
})
