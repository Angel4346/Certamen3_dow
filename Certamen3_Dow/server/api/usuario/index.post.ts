import { prisma } from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { nombre, apellido, email, password, rol } = body as {
    nombre?: string
    apellido?: string
    email?: string
    password?: string
    rol?: string
  }

  if (!nombre || !apellido || !email || !password || !rol) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Todos los campos son requeridos'
    })
  }

  const existing = await prisma.usuario.findUnique({
    where: { password }
  })

  if (existing) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Ya existe un usuario con esa contraseña'
    })
  }

  return await prisma.usuario.create({
    data: {
      nombre,
      apellido,
      email,
      password,
      rol
    }
  })
})