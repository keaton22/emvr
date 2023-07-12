import { NextRequest, NextResponse } from 'next/server'
import { pusherServer } from '~/lib/pusher'
import { ConnectionKeyDefinition } from '~/definitions/connection/_connection'
import { MessageDefinition, SenderNounDefinition } from '~/definitions/pusherApi/message'
import { findUserBySocketId } from '~/app/prisma-actions'
import { prisma } from '~/lib/prisma'
import { createResponseMessage } from '~/utils'

// let the client (pilot or passenger) connect or disconnect from a channel
async function updateConnection(sender: SenderNounDefinition, roomId: string, callback: (success: boolean) => void) {
	// track whether this function succeeds or fails
	let success = false

	// get the initial user information for all users subscribed to the requested channel
	const userCount: Record<string, any> = await pusherServer
		.get({ path: `/channels/presence-${roomId}/users` })
		.then((response) => {
			const count = response.json()
			return count
		})
		.catch((error) => {
			console.error(`error in getting users from pusher`, error.message)
		})
	console.log(`user count for presence-${roomId} from pusher server `, userCount)

	// if there are no users in the channel, go ahead and let the user join
	if (userCount.users.length === 0) {
		success = true
	} else {
		// sort through each of the users subscribed to the channel
		for (const user of userCount.users) {
			// find each user in our database via their userId to find their user 'type'
			const usersInChannel = await findUserBySocketId(user.id)
				.catch((error) => {
					console.error(`error in finding user by socketId ${user.id}`, error.message)
				})
				.finally(async () => {
					await prisma.$disconnect()
				})
			console.log(`each user filtered from prisma database`, usersInChannel)

			// if the users in the channel return with data...
			if (usersInChannel !== undefined && usersInChannel !== null) {
				// if the user type is a user, mark it as a success
				if (usersInChannel.type === 'USER') {
					success = true
				}
				switch (sender) {
					// if the sender who is trying to join the room is a PILOT
					case 'PILOT':
						// and if the user in the channel from the pusher data is a PILOT
						if (usersInChannel.type === 'PILOT') {
							// throw an error and prevent the incoming sender from proceeding
							console.error(
								`A pilot tried to connect to room ${roomId}, but was blocked because there's already a pilot in this room!`
							)
							// mark it as a rejection
							success = false
							// exit out of the loop because it doesn't need to execute any more after rejection
							return callback(success)
						} else {
							// otherwise, the users in the room are a PASSENGER or USER
							// mark it as success and return the result in the callback below
							success = true
						}
						break
					// if the sender who is trying to join the room is a PASSENGER
					case 'PASSENGER':
						// and if the user in the channel from the pusher data is a PASSENGER
						if (usersInChannel.type === 'PASSENGER') {
							//  throw an error and prevent the incoming user from proceeding
							console.error(
								`A passenger tried to connect to room ${roomId}, but was blocked because there's already a passenger in this room!`
							)
							// mark it as a rejection
							success = false
							// exit out of the loop because it doesn't need to execute any more after rejection
							return callback(success)
						} else {
							// otherwise, the users in the room are a PILOT or USER
							// mark it as success and return the result in the callback below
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


export async function POST(request: NextRequest) {
	const incomingMessage: MessageDefinition<ConnectionKeyDefinition> = await request.json()

	// create an empty variable to hold the response message upon completion of the function
	let responseMessage: MessageDefinition<ConnectionKeyDefinition> | null = null

	// if the 'action' verb is not valid
	if (incomingMessage.action !== 'CONNECT') {
		// construct an error message with status 500 to send back to 'api/pusher/auth' to deny entry
		const outgoingConnectionMessage = createResponseMessage(incomingMessage, 500)
		return (responseMessage = outgoingConnectionMessage)
	} else {
		// otherwise check the current connection status of the requested channel and allow or deny entry to the sender
		await updateConnection(
			incomingMessage.sender,
			incomingMessage.payload.roomId,
			(wasConnectionUpdateSuccessful) => {
				// if the connection was not succesful
				if (!wasConnectionUpdateSuccessful) {
					// construct an error message with status 500 to send back to 'api/pusher/auth' to deny entry
					const outgoingConnectionMessage = createResponseMessage(incomingMessage, 500)
					return (responseMessage = outgoingConnectionMessage)
				}
				// if there were no issues with the connection updates
				else {
					// construct the successful outgoingMessage with a status 200 to send back to 'api/pusher/auth' to deny entry
					const outgoingConnectionMessage = createResponseMessage(incomingMessage, 200)
					return (responseMessage = outgoingConnectionMessage)
				}
			}
		).catch((error) => {
			console.error(error.message)
		})
	}

	if (responseMessage === null) {
		console.error('response message is null and shouldnt be!')
	}
	return NextResponse.json(responseMessage)
}
