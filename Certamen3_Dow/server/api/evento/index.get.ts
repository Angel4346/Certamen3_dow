import { prisma } from '../../utils/prisma'

export default defineEventHandler(async () => {
  return await prisma.evento.findMany({
    include: {
      inscritos: true,
    },
    orderBy: {
      id: 'asc',
    },
  })
})
