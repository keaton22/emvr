import { RoomDefinition } from '~/definitions/room/_room'
import { ConnectionVerbDefinition, SenderNounDefinition } from '~/definitions/pusherApi/message'
import { prisma } from '~/lib/prisma'
import { RoomConnectionData } from '~/definitions/occupancy/_occupancy'

export async function getAllRooms() {
	try {
		const rooms: RoomDefinition[] = await prisma.room.findMany({
			orderBy: {
				id: 'asc',
			},
		})
		return rooms
	} catch (error) {
		console.error('Error in retrieving rooms', error)
	}
}

export async function findRoomById(roomId: string) {
	try {
		const roomData: RoomDefinition | null = await prisma.room.findUnique({
			where: {
				id: roomId,
			},
		})
		if (roomData !== null) {
			return roomData
		} else {
			console.error(`The data for room ${roomId} is null and shouldn't be!`)
		}
	} catch (error) {
		console.error(`Error in retreiving room ${roomId} data`, error)
	}
}

export async function findUserBySocketId(socketId: string) {
    try {
        const userData = await prisma.user.findUnique({
            where: {
                socket_id: socketId
            }
        })
        if (userData !== null) {
			return userData
		} else {
			console.error(`The data for the user ${socketId} is null and shouldn't be!`)
            return null
		}
    } catch (error) {
        console.error(`Error in finding user by socket id: ${socketId}`)
    }
}

export async function updateRoomById(
	roomId: string,
	sender: SenderNounDefinition,
	desiredAction: ConnectionVerbDefinition,
	clientId: string,
	callback: (updatedRoom: RoomDefinition) => void
) {
	let data: RoomConnectionData = {}
	switch (desiredAction) {
		case 'CONNECT':
			if (sender === 'PILOT') {
				data = {
					connectedPilotId: clientId,
				}
			} else if (sender === 'PASSENGER') {
				data = {
					connectedPassengerId: clientId,
				}
			}
			break
		case 'DISCONNECT':
			if (sender === 'PILOT') {
				data = {
					connectedPilotId: null,
				}
			} else if (sender === 'PASSENGER') {
				data = {
					connectedPassengerId: null,
				}
			}
			break
		default:
			console.error('The `action` sent in the message is not valid!')
	}
	try {
		const updatedRoom: RoomDefinition = await prisma.room.update({
			where: {
				id: roomId,
			},
			data,
		})
		callback(updatedRoom)
	} catch (error) {
		console.error(`Error in updating room ${roomId}`, error)
	}
}
