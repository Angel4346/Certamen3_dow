export default defineEventHandler(async () => {
    return await prisma.usuario.findMany()
})