import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
	// * Create the four main rooms

    await prisma.room.deleteMany()

	const rooms = await prisma.room.createMany({
		data: [
			{
				roomId: 1,
				isPilotConnected: false,
				isPassengerConnected: false,
			},
			{
				roomId: 2,
				isPilotConnected: false,
				isPassengerConnected: false,
			},
			{
				roomId: 3,
				isPilotConnected: false,
				isPassengerConnected: false,
			},
			{
				roomId: 4,
				isPilotConnected: false,
				isPassengerConnected: false,
			},
		],
	})
}

main()
	.catch((error) => {
		console.error(error.message)
	})
	.finally(async () => {
		await prisma.$disconnect()
	})
