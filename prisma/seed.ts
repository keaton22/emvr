import { PrismaClient } from '@prisma/client'

export const prisma = new PrismaClient()

async function seeds() {
	// ! For testing purposes only
    await prisma.user.deleteMany()
}

seeds()
	.catch((error) => {
		console.error(error.message)
	})
	.finally(async () => {
		await prisma.$disconnect()
	})
