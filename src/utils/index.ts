import { ConnectionKeyDefinition } from '~/definitions/connection/_connection'
import { ConnectionVerbDefinition, DefaultVerbsDefinition, MessageDefinition } from '~/definitions/pusherApi/message'

// using this fixes the INVALID URL error that randomly gets thrown when refreshing the page
const dataURL = 'http://localhost:3000/api/pusher/occupancy'

export async function updateConnectionHandler(
	outgoingMessage: MessageDefinition<ConnectionKeyDefinition>,
	callback: (responseMessage: MessageDefinition<ConnectionKeyDefinition>) => void
) {
	try {
		const response = await fetch(dataURL, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(outgoingMessage),
		})
		const responseMessage = await response.json() as MessageDefinition<ConnectionKeyDefinition>
		callback(responseMessage)
	} catch (error) {
		console.error(`error in POST request to update connection for room ${outgoingMessage.payload.roomId}`, error)
	}
}

// create a 200 or 500 connection message for all responses from the server
export function createResponseMessage(incomingMessage: MessageDefinition<ConnectionKeyDefinition>, status: number) {
	let action: ConnectionVerbDefinition | DefaultVerbsDefinition

	// if the status code is anything but 200, then make the action an 'ERROR'
	switch (status) {
		case 200:
			action = 'CONNECT'
			break
		default:
			action = 'ERROR'
			break
	}

	const outgoingMessage: MessageDefinition<ConnectionKeyDefinition> = {
		sender: 'SERVER',
		recipient: incomingMessage.sender,
		action: action,
		payload: {
			status: status,
			roomId: incomingMessage.payload.roomId,
			clientId: incomingMessage.payload.clientId,
		},
	}
	return outgoingMessage
}
