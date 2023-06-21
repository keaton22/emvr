import { ConnectionKey, ConnectionKeyDefinition } from '~/definitions/connection/_connection'
import { ConnectionVerbDefinition, MessageDefinition, SenderNounDefinition } from '~/definitions/pusherApi/message'
import { useEffect } from 'react'
import { Vector3 } from 'three'
import { pusherClient } from '~/lib/pusher'
import Callback from 'pusher-js/types/src/core/events/callback'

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

// create a custom hook that fires when the user clicks the browser's back button
export function useBackButton(callback: () => void) {
	useEffect(() => {
		window.addEventListener('popstate', callback)
	})
	return () => {
		window.removeEventListener('popstate', () => {})
	}
}

export function updateConnection(
	roomId: string,
	sender: SenderNounDefinition,
	recipient: SenderNounDefinition,
	action: ConnectionVerbDefinition,
    // ! Update type defs
    callback: (wasItSuccessful : any) => void
) {
	// if the 'action' verb is not valid, throw an error and bail
	if (action !== 'CONNECT' && action !== 'DISCONNECT') {
		console.error(`The 'action' verb '${action}' is invalid!`)
		// construct an error message to send back via the 'callback' function
		const outgoingMessage: MessageDefinition<ConnectionKeyDefinition> = {
			sender: sender,
			recipient: recipient,
			action: 'ERROR',
			payload: {
				roomId: roomId,
				clientId: pusherClient.connection.socket_id,
			},
		}
		occupancyHandler(outgoingMessage, (wasItSuccessful) => {
            callback(wasItSuccessful)
        })
	} else {
		// construct the request
		const outgoingMessage: MessageDefinition<ConnectionKeyDefinition> = {
			sender: sender,
			recipient: recipient,
			action: action,
			payload: {
				roomId: roomId,
				clientId: pusherClient.connection.socket_id,
			},
		}
		// send a POST request to the pusher server with the constructed message
        // ! ADD TYPE DEFINITION FOR CALLBACK
		occupancyHandler(outgoingMessage, (wasItSuccessful) => {
            callback(wasItSuccessful)
        })
	}
}

export async function occupancyHandler(outgoingMessage: MessageDefinition<ConnectionKeyDefinition>, callback: (wasItSuccessful : boolean) => void) {
	try {
		const response = await fetch('/api/pusher/occupancy', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(outgoingMessage),
		})
		const message = await response.json()
        callback(message)
	} catch (err) {
		console.error(`Error in POST request to update connection for room ${outgoingMessage.payload.roomId}`, err)
	}
}
