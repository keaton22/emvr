import { ConnectionKeyDefinition } from '~/definitions/connection/_connection'
import { ConnectionVerbDefinition, DefaultVerbsDefinition, MessageDefinition, SenderNounDefinition } from '~/definitions/pusherApi/message'
import { Vector3 } from 'three'
import { User } from '~/definitions/occupancy/_occupancy'

// convert the value continuum of "speed" away from "0 to 1" and into "1 to 0"
// so that the "duration" value is smaller as the "speed" value increases
export function calculateDuration(speed: number, maxDuration: number) {
	const speedReciprocal = 1 / (speed + 0.01)
	const speedInverse = speedReciprocal / 10
	return speedInverse * maxDuration
}

export function makeVector3(x: number, y: number, z: number): Vector3 {
	return [x, y, z] as any as Vector3
}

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
		const responseMessage: MessageDefinition<ConnectionKeyDefinition> = await response.json()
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

	let outgoingMessage: MessageDefinition<ConnectionKeyDefinition> = {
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
