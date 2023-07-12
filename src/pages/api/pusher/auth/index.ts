import { NextApiRequest, NextApiResponse } from 'next'
import { pusherServer } from '~/lib/pusher'
import { updateConnectionHandler } from '~/utils'
import { ConnectionVerbDefinition, MessageDefinition, SenderNounDefinition } from '~/definitions/pusherApi/message'
import { createUser } from '~/app/prisma-actions'
import { ChannelAuthResponse, PresenceChannelData } from 'pusher'
import { ConnectionKeyDefinition } from '~/definitions/connection/_connection'
import { createResponseMessage } from '~/utils'

interface RequestBody {
    socket_id: string,
    channel_name: string,
    sender: SenderNounDefinition,
    recipient: SenderNounDefinition,
    roomId: string,
    action: ConnectionVerbDefinition
}

export default async function handler(request: NextApiRequest, response: NextApiResponse) {
	const { socket_id, channel_name, sender, recipient, roomId, action }  = request.body as RequestBody

	// construct an outgoing message to send to the server for authorization
	const outgoingMessage: MessageDefinition<ConnectionKeyDefinition> = {
		sender: sender,
		recipient: recipient,
		action: action,
		payload: {
			roomId: roomId,
			clientId: socket_id,
		},
	}

	// create a response message based on success or failure to authorize the channel connection
	let responseMessage: MessageDefinition<ConnectionKeyDefinition> | ChannelAuthResponse | null = null

	// create the presenceData requested in pusher `authorizeChannel` function
	const presenceData: PresenceChannelData = {
		user_id: socket_id,
		user_info: {
			type: sender,
		},
	}

	// create a new user in our database with the params provided in each pusher instance in room home & individual rooms to describe their user 'type'
	const newUser = await createUser(sender, socket_id)
		// .catch((error) => {
		// 	console.error('error in creating user', error)
		// })
		// .finally(async () => {
		// 	await prisma.$disconnect()
		// })

	// once the new user is created
	if (newUser !== undefined) {
		console.log('new user created', newUser)
		// if the sender is trying to access the room home page, and their user type is 'USER' then go ahead and authorize them
		if (roomId === 'HOME' && sender === 'USER') {
			try {
				const auth = pusherServer.authorizeChannel(socket_id, channel_name, presenceData)
				console.log('auth in home occurred', auth)
				responseMessage = auth
			} catch (error) {
				// construct an error message with status 500 to send back to the initial sender
				const outgoingErrorMessage = createResponseMessage(outgoingMessage, 500)
				responseMessage = outgoingErrorMessage
			}
			return response.send(responseMessage)
			// if a user is attempting to access a room, send the params to update their connection with the newUser creation data
		} else if (sender === 'PILOT' || sender === 'PASSENGER') {
            if (
				roomId !== 'presence-1' &&
				roomId !== 'presence-2' &&
				roomId !== 'presence-3' &&
				roomId !== 'presence-4' &&
				roomId !== 'HOME'
			) {
				const outgoingConnectionMessage = createResponseMessage(outgoingMessage, 500)
				return response.send(outgoingConnectionMessage)
			}
			updateConnectionHandler(outgoingMessage, (callback: MessageDefinition<ConnectionKeyDefinition>) => {
				// if the server responds that the user can join the requested room, go ahead and authorize them
				if (callback.payload.status === 200) {
					try {
						const auth = pusherServer.authorizeChannel(socket_id, channel_name, presenceData)
						console.log('auth in room occurred', auth)
						responseMessage = auth
					} catch (error) {
						// construct an error message with status 500 to send back to the initial sender
						const outgoingErrorMessage = createResponseMessage(outgoingMessage, 500)
						responseMessage = outgoingErrorMessage
					}
				}
				// if the server responds with anything other than a 200 status code, return the error message provided in the callback
				else {
					responseMessage = callback
				}
				return response.send(responseMessage)
			}).catch((error) => {
				console.error('error in updating connection', error)
			})
		} else {
			console.error('sender doesnt fit the required params')
		}
	} else {
		return response.send(responseMessage)
	}
}
