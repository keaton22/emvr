import { PrismaClient } from '@prisma/client'

export const prisma = new PrismaClient()

async function seeds() {
	// ! For testing purposes only, delete once moved to production
	await prisma.room.deleteMany()

	const rooms = await prisma.room.createMany({
		data: [
			{
				id: '1',
			},
			{
				id: '2',
			},
			{
				id: '3',
			},
			{
				id: '4',
			},
		],
	})

    await prisma.user.deleteMany()

}

seeds()
	.catch((error) => {
		console.error(error.message)
	})
	.finally(async () => {
		await prisma.$disconnect()
	})
