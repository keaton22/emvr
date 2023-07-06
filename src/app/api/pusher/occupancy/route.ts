import { NextResponse } from 'next/server'
import { OccupancyDefinition, OccupancyKey, OccupancyKeyDefinition } from '~/definitions/occupancy/_occupancy'
import { pusherServer } from '~/lib/pusher'
import { ConnectionKeyDefinition } from '~/definitions/connection/_connection'
import {
	ConnectionVerbDefinition,
	MessageDefinition,
	OccupancyVerbDefinition,
	SenderNounDefinition,
} from '~/definitions/pusherApi/message'
import { findUserBySocketId } from '~/app/prisma-actions'
import { prisma } from '~/lib/prisma'
import { ResponseBody } from '~/definitions/pusherApi/message'
import { RoomDefinition } from '~/definitions/room/_room'
import { PresenceChannel } from 'pusher-js'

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

	const userCount = await pusherServer
		.get({ path: `/channels/presence-${roomId}/users` })
		.then((response) => {
			const count = response.json()
			return count
		})
		.catch((error) => {
			console.error(`Error in getting users from Pusher`, error.message)
		})

	console.log('user count!!', userCount)

	// if there are no users in the channel, go ahead and let the user join
	if (userCount.users.length === 0) {
		success = true
	} else {
		for (const user of userCount.users) {
			const socketId: string = user.id
			const usersInChannel = await findUserBySocketId(socketId)
				.catch((error) => {
					console.error(`Error in finding room ${roomId}`, error.message)
				})
				.finally(async () => {
					await prisma.$disconnect()
				})

			console.log('each user filtered', usersInChannel)

			if (usersInChannel !== undefined && usersInChannel !== null) {
				switch (sender) {
					case 'PILOT':
						if (usersInChannel.type === 'PILOT') {
							// if there is already a PILOT in this room, throw an error and prevent the incoming user from proceeding
							console.error(
								`A pilot tried to connect to room ${roomId}, but was blocked because there's already a pilot in this room!`
							)
							success = false
                            return callback(success)
						} 
                        else {
							success = true
						}
						break
					case 'PASSENGER':
						if (usersInChannel.type === 'PASSENGER') {
							// if there is already a PASSENGER in this room, throw an error and prevent the incoming user from proceeding
							console.error(
								`A passenger tried to connect to room ${roomId}, but was blocked because there's already a passenger in this room!`
							)
							success = false
                            return callback(success)
						} 
                         else {
							success = true
						}
						break
					default:
						break
				}
			}
		}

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
