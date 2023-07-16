import { NextApiRequest, NextApiResponse } from 'next'
import { pusherServer } from '~/lib/pusher'
import { ConnectionVerbDefinition, MessageDefinition, SenderNounDefinition } from '~/definitions/pusherApi/message'
import { ChannelAuthResponse, PresenceChannelData } from 'pusher'
import { ConnectionKeyDefinition } from '~/definitions/connection/_connection'
import { createResponseMessage } from '~/utils'

interface RequestBody {
	socket_id: string
	channel_name: string
	sender: SenderNounDefinition
	recipient: SenderNounDefinition
	roomId: string
	action: ConnectionVerbDefinition
}

export default async function handler(request: NextApiRequest, response: NextApiResponse) {
	const { socket_id, channel_name, sender, recipient, roomId, action } = request.body as RequestBody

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
			roomId: roomId,
		},
	}

	if (roomId !== '1' && roomId !== '2' && roomId !== '3' && roomId !== '4' && roomId !== 'HOME') {
		throw new Error(`invalid roomId`)
	}

	if (sender !== 'USER' && sender !== 'PILOT' && sender !== 'PASSENGER') {
		throw new Error(`invalid sender`)
	}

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
	}

	if ((sender === 'PILOT' || sender === 'PASSENGER') && (roomId === '1' || '2' || '3' || '4')) {
		try {
			const auth = pusherServer.authorizeChannel(socket_id, channel_name, presenceData)
			console.log('auth in room occurred', auth)
			responseMessage = auth
		} catch (error) {
			// construct an error message with status 500 to send back to the initial sender
			const outgoingErrorMessage = createResponseMessage(outgoingMessage, 500)
			responseMessage = outgoingErrorMessage
		}
		return response.send(responseMessage)
	}

	return response.send(responseMessage)
}
