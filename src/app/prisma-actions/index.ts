import { prisma } from '~/lib/prisma'
import { User } from '~/definitions/occupancy/_occupancy'
import { ClientNounDefinition } from '~/definitions/pusherApi/message'

// USERS
export async function findUserBySocketId(socketId: string) {
	try {
		const userData = await prisma.user.findUnique({
			where: {
				socket_id: socketId,
			},
		})
		return userData
	} catch (error) {
		console.error(`Error in finding user by socket id: ${socketId}`)
	}
}

export async function createUser(userType: ClientNounDefinition, socketId: string, callback: (newUser: User) => void) {
    try {
		const newUser : User = await prisma.user.create({
			data: {
				type: userType,
				socket_id: socketId,
			},
		})
		callback(newUser)
	} catch (error) {
		console.error(`Error creating user with socket id: ${socketId}`)
	}
}
