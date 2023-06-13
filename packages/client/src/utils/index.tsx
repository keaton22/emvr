import { ConnectionKey, ConnectionKeyDefinition } from '@definitions/connection/_connection'
import { ConnectionVerbDefinition, MessageDefinition, SenderNounDefinition } from '@definitions/webSocketsApi/message'
import { useEffect } from 'react'
import { Socket } from 'socket.io-client'
import { Vector3 } from 'three'

// convert the value continuum of "speed" away from "0 to 1" and into "1 to 0"
// so that the "duration" value is smaller as the "speed" value increases
export function calculateDuration(speed: number, maxDuration: number) {
	const speedReciprocal = 1 / (speed + 0.01)
	const speedInverse = speedReciprocal / 10
	return speedInverse * maxDuration
}

export function makeAnimatableVector3(x: number, y: number, z: number) {
	// this is the solution for making the 'Vector3' type work in React Spring animations as per the offical GitHub
	// See this relevant issue - https://github.com/pmndrs/react-spring/issues/1205#issuecomment-802150675
	return [x, y, z] as any as Vector3
}

export function updateConnection(
	webSocket: Socket | null,
	roomId: string,
	sender: SenderNounDefinition,
	recipient: SenderNounDefinition,
	action: ConnectionVerbDefinition
) {
	// create a plain-english string whose value is either 'connect'
	// or 'disconnect' (for use with the console messaging)
	const connectionVerb = action.toLowerCase()
	// create a plain-english string whose value is either 'to' or
	// 'from' (depending on the value of 'connectionVerb')
	const connectionPreposition = connectionVerb === 'connect' ? 'to' : 'from'

	// if the 'action' verb is not valid, throw an error and bail
	if (action !== 'CONNECT' && action !== 'DISCONNECT') {
		console.error(`The 'action' verb '${action}' is invalid!`)
		// construct an error message to send back via the 'callback' function
		const incomingMessage: MessageDefinition<ConnectionKeyDefinition> = {
			sender: sender,
			recipient: recipient,
			action: 'ERROR',
			payload: {
				roomId: roomId,
			},
		}
		return
	}

	// construct the request
	const outgoingMessage: MessageDefinition<ConnectionKeyDefinition> = {
		sender: sender,
		recipient: recipient,
		action: action,
		payload: {
			roomId: roomId,
		},
	}

	// send the request
	webSocket?.emit(ConnectionKey, outgoingMessage, (incomingMessage: MessageDefinition<ConnectionKeyDefinition>) => {
		// if the connection had an error
		if (incomingMessage.action === 'ERROR') {
			console.error(
				`There was an error with ${connectionVerb}ing ${connectionPreposition} the room!`,
				incomingMessage
			)
		}
		// if the connection was successful
		else {
			console.log(
				`Successfully ${connectionVerb}ed ${connectionPreposition} roomId '${incomingMessage.payload.roomId}'!`,
				incomingMessage
			)
		}
	})
}

// create a custom hook that fires when the user clicks the browser's back button
export function useBackButton(callback: () => void) {
	useEffect(() => {
		window.addEventListener('popstate', callback)
	})
	return () => {
		window.removeEventListener('popstate', () => {})
	}
}
