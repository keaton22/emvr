import { NextResponse } from 'next/server'
import { OccupancyDefinition, OccupancyKey, OccupancyKeyDefinition } from '~/definitions/occupancy/_occupancy'
import { pusherClient, pusherServer } from '~/lib/pusher'
import { ConnectionKeyDefinition } from '~/definitions/connection/_connection'
import {
	ConnectionVerbDefinition,
	MessageDefinition,
	OccupancyVerbDefinition,
	SenderNounDefinition,
} from '~/definitions/pusherApi/message'
import { updateRoomById, findRoomById, getAllRooms } from '~/app/prisma-actions'
import { prisma } from '~/lib/prisma'
import { ResponseBody } from '~/definitions/pusherApi/message'
import { RoomDefinition } from '~/definitions/room/_room'

// let the client (pilot or passenger) connect or disconnect from a room
async function updateConnection(
	desiredAction: ConnectionVerbDefinition,
	sender: SenderNounDefinition,
	roomId: string,
	clientId: string,
	callback: (success: boolean) => void
) {
	// track whether this function succeeds or fails
	let success: boolean = false

	// call Prisma to find the room by the specified roomId and create a variable for it
	const room = await findRoomById(roomId)
		.catch((error) => {
			console.error(`Error in finding room ${roomId}`, error.message)
		})
		.finally(async () => {
			await prisma.$disconnect()
		})

	// if no 'room' has a matching 'id', throw an error and bail
	if (room === null || room === undefined) {
		console.error(`No 'room' in the 'rooms' array has an 'id' matching '${roomId}'`)
		return
	} else {
		// update the 'rooms' array based on the connection changes
		switch (sender) {
			// if the incoming client is a pilot
			case 'PILOT':
				switch (desiredAction) {
					// if the incoming client is trying to connect to the room
					case 'CONNECT':
						// if the room already has a pilot in it AND it is not the current client (onReload)
						if (room.connectedPilotId !== null && room.connectedPilotId !== clientId) {
							// throw an error and prevent the incoming pilot from proceeding
							console.error(
								`A pilot tried to connect to room ${roomId}, but was blocked because there's already a pilot in this room!`
							)
							success = false
						} // if the room doesn't have a pilot in it yet
						else {
							// mark this room as being occupied by the incoming pilot and allow them to proceed
							updateRoomById(roomId, sender, desiredAction, clientId, (updatedRoom: RoomDefinition) => {
                                console.log('updated room', updatedRoom)
                            })
								.catch((error) => {
									console.error(error.message)
								})
								.finally(async () => {
									await prisma.$disconnect()
								})
							success = true
						}
						break
					// if the incoming client is trying to disconnect from the room
					case 'DISCONNECT':
						// if the room is occupied by a different pilot OR the room is already empty
						if (
							room.connectedPilotId !== clientId
							// || room.connectedPilotId === null
						) {
							// throw an error (because this pilot doesn't have jurisdiction to make
							// changes in this room) and prevent the outgoing pilot from proceeding
							console.error(
								`A pilot tried to disconnect from room ${roomId}, but was ignored because they weren't in the room to begin with!`
							)
							success = false
						}
						// if the current pilot is in the current room
						else {
							// mark this room as being unoccupied by any pilot and proceed
							updateRoomById(roomId, sender, desiredAction, clientId, (updatedRoom: RoomDefinition) => {
                                console.log('updated room', updatedRoom)
                            })
								.catch((error) => {
									console.error(error.message)
								})
								.finally(async () => {
									await prisma.$disconnect()
								})
							success = true
						}
						break
					// if the incoming client does any other action, ignore it
					default:
						break
				}
				break
			// if the incoming client is a passenger
			case 'PASSENGER':
				switch (desiredAction) {
					// if the incoming client is trying to connect to the room
					case 'CONNECT':
						// if the room already has a passenger in it AND it is not the current client (onReload)
						if (room.connectedPassengerId !== null && room.connectedPassengerId !== clientId) {
							// throw an error and prevent the incoming passenger from proceeding
							console.error(
								`A passenger tried to connect to room ${roomId}, but was blocked because there's already a passenger in this room!`
							)
							success = false
						} // if the room doesn't have a passenger in it yet
						else {
							// mark this room as being occupied by the incoming passenger and allow them to proceed
							updateRoomById(roomId, sender, desiredAction, clientId, (updatedRoom: RoomDefinition) => {
                                console.log('updated room', updatedRoom)
                            })
								.catch((error) => {
									console.error(error.message)
								})
								.finally(async () => {
									await prisma.$disconnect()
								})
							success = true
						}
						break
					// if the incoming client is trying to disconnect from the room
					case 'DISCONNECT':
						// if the room is occupied by a different passenger OR the room is already empty
						if (
							room.connectedPassengerId !== clientId
							// || room.connectedPassengerId === null
						) {
							// throw an error (because this passenger doesn't have jurisdiction to make
							// changes in this room) and prevent the outgoing passenger from proceeding
							console.error(
								`A passenger tried to disconnect from room ${roomId}, but was ignored because they weren't in the room to begin with!`
							)
							success = false
						}
						// if the current passenger is in the current room
						else {
							// mark this room as being unoccupied by any passenger and proceed
							updateRoomById(roomId, sender, desiredAction, clientId, (updatedRoom: RoomDefinition) => {
                                console.log('updated room', updatedRoom)
                            })
								.catch((error) => {
									console.error(error.message)
								})
								.finally(async () => {
									await prisma.$disconnect()
								})
							success = true
						}
						break
					// if the incoming client does any other action, ignore it
					default:
						break
				}
				break
			// if the incoming client is any other client type, ignore them
			default:
				break
		}
	}

	if (success) {
		if (desiredAction === 'CONNECT') {
			// first, forcefully disconnecty the client from each room (just in case)
			pusherClient.allChannels().forEach((channel) => {
				pusherClient.unsubscribe(channel.name)
			})
			// call the function to send the updated occupancy message to anyone viewing the 'Rooms' page
			triggerOccupancyEvent('LIST', sender)
		}
		// if the client is trying to disconnect from the room, go ahead and disconnect them
		else if (desiredAction === 'DISCONNECT') {
			// unsubscribe from the room
			pusherClient.unsubscribe('room-' + roomId)
			// call the function to send the updated occupancy message to anyone viewing the 'Rooms' page
			triggerOccupancyEvent('LIST', sender)
		}
		// tell the calling function whether this function ran successfully or not so that we can send a 200 status message
	}
	callback(success)
}

function createConnectionMessage(incomingMessage: MessageDefinition<ConnectionKeyDefinition>) {
	// create an empty outgoingMessage that we can populate dynamically depending on the message's 'action'
	let outgoingMessage: MessageDefinition<ConnectionKeyDefinition>

	// structure the outgoingMessage differently depending on what the incomingMessage's 'action' was
	switch (incomingMessage.action) {
		// if it's a 'connect', then it's heading back to the original sender for confirmation
		case 'CONNECT':
			outgoingMessage = {
				sender: 'SERVER',
				recipient: incomingMessage.sender,
				action: 'CONNECT',
				payload: {
					roomId: incomingMessage.payload.roomId,
					clientId: incomingMessage.payload.clientId,
				},
			}
			break
		// if it's a 'disconnect', then it's heading back to the original sender for confirmation
		case 'DISCONNECT':
			outgoingMessage = {
				sender: 'SERVER',
				recipient: incomingMessage.sender,
				action: 'DISCONNECT',
				payload: {
					roomId: incomingMessage.payload.roomId,
					clientId: incomingMessage.payload.clientId,
				},
			}
			break
		// else, it's an error
		default:
			console.error("The 'action' sent in the websocket message isn't valid")
			// create a custom error message to send back to the original sender
			outgoingMessage = {
				sender: 'SERVER',
				recipient: incomingMessage.sender,
				action: 'ERROR',
				payload: {
					roomId: incomingMessage.payload.roomId,
					clientId: incomingMessage.payload.clientId,
				},
			}
			break
	}
	return outgoingMessage
}

// convert the 'rooms' type to the 'occupancy' type for delivery to the Rooms page
export async function convertRoomsToOccupancy(): Promise<OccupancyDefinition[] | null> {
	// trigger a prisma request to get all rooms from the database
	const rooms = await getAllRooms()
		.catch((error) => {
			console.error(error.message)
		})
		.finally(async () => {
			await prisma.$disconnect()
		})

	if (rooms !== undefined && rooms !== null) {
		return rooms.map((room) => ({
			id: room.id,
			isPilotConnected: room.connectedPilotId !== null,
			isPassengerConnected: room.connectedPassengerId !== null,
		}))
	} else {
		console.error('Unable to retrieve room data')
	}
	return null
}

// create the occupancy message after retrieving the room data returned in `convertRoomsToOccupancy`
async function triggerOccupancyEvent(action: OccupancyVerbDefinition, sender: SenderNounDefinition) {
	// create an empty outgoingMessage that we can populate dynamically depending on the message's 'action'
	let outgoingMessage: MessageDefinition<OccupancyKeyDefinition>

	const occupancy: OccupancyDefinition[] | null = await convertRoomsToOccupancy()

	if (occupancy !== null) {
		// structure the outgoingMessage differently depending on what the incomingMessage's 'action' was
		switch (action) {
			// if it's a 'list', then it's heading back to the original sender with the 'rooms' array data
			case 'LIST':
				outgoingMessage = {
					sender: 'SERVER',
					recipient: sender,
					action: action,
					payload: {
						occupancy: occupancy,
					},
				}
				break
			// else, it's an error
			default:
				console.error("The 'action' sent in the message isn't valid")
				// create a custom error message to send back to the original sender
				outgoingMessage = {
					sender: 'SERVER',
					recipient: sender,
					action: 'ERROR',
					payload: {
						// pass an empty array to satisfy the 'OccupancyPayloadDefinition' requirements
						occupancy: [],
					},
				}
				break
		}
		pusherServer.trigger(OccupancyKey, 'OCCUPANCY EVENT', outgoingMessage)
		return outgoingMessage
	} else {
		console.error('The data returned in `convertRoomsToOccupancy` is null')
	}
}

export async function POST(request: Request) {
	const incomingMessage: MessageDefinition<ConnectionKeyDefinition> = await request.json()

	// create a plain-english string whose value is either 'connect' or 'disconnect' (for use with the console messaging)
	const connectionVerb = incomingMessage.action.toLowerCase()
	// create a plain-english string whose value is either 'to' or 'from' (depending on the value of 'connectionVerb')
	const connectionPreposition = connectionVerb === 'connect' ? 'to' : 'from'

	// create an empty variable to hold the response message upon completion of the function
	let responseMessage: NextResponse<ResponseBody> | null = null

	// if the incoming message had an error
	if (incomingMessage.action === 'ERROR') {
		return (responseMessage = NextResponse.json({
			status: 404,
			message: `There was an error with ${connectionVerb}ing ${connectionPreposition} the room!`,
			incomingMessage,
		}))
	} else {
		// otherwise update the connection status for the room
		await updateConnection(
			incomingMessage.action,
			incomingMessage.sender,
			incomingMessage.payload.roomId,
			incomingMessage.payload.clientId,
			(wasConnectionUpdateSuccessful) => {
				// if the connection was not succesful
				if (!wasConnectionUpdateSuccessful) {
					// construct an error message to send back to the original sender
					const outgoingMessage: MessageDefinition<ConnectionKeyDefinition> = {
						sender: 'SERVER',
						recipient: incomingMessage.sender,
						action: 'ERROR',
						payload: incomingMessage.payload,
					}
					// send the error message back to the original sender
					return (responseMessage = NextResponse.json({
						status: 404,
						message: `There was an error with ${connectionVerb}ing ${connectionPreposition} the room!`,
						outgoingMessage,
					}))
				}
				// if there were no issues with the connection updates
				else {
					// construct the successful outgoingMessage to trigger the CONNECTION event for the Pilot and Passenger
					const outgoingConnectionMessage = createConnectionMessage(incomingMessage)
					// send the outgoingMessage back to the original sender with a status code to allow or deny their entry onto the page
					return (responseMessage = NextResponse.json({
						status: 200,
						message: `Successfully ${connectionVerb}ed ${connectionPreposition} roomId '${incomingMessage.payload.roomId}'!`,
						outgoingConnectionMessage,
					}))
				}
			}
		).catch((error) => {
			console.error(error.message)
		})
	}

	if (responseMessage === null) {
		console.error('Response message is null and shouldnt be!')
	}
	return responseMessage
}

export async function GET() {
	const rooms = await convertRoomsToOccupancy().catch((error) => {
		console.error('Error in converting room data to occupancy data', error.message)
	})

	if (rooms !== null && rooms !== undefined) {
		return NextResponse.json(rooms)
	} else {
		console.error('Room data is not in correct format')
	}
}
