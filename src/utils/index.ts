import { ConnectionKeyDefinition } from '~/definitions/connection/_connection'
import { ConnectionVerbDefinition, MessageDefinition, SenderNounDefinition } from '~/definitions/pusherApi/message'
import { useEffect } from 'react'
import { Vector3 } from 'three'
import { User } from '~/definitions/occupancy/_occupancy'
import { NextResponse } from 'next/server'
import { ResponseBody } from '~/definitions/pusherApi/message'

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
	user: User,
	recipient: SenderNounDefinition,
	action: ConnectionVerbDefinition,
	callback: (responseMessage: NextResponse<ResponseBody>) => void
) {
	let outgoingMessage: MessageDefinition<ConnectionKeyDefinition>
	// if the 'action' verb is not valid, throw an error and bail
	if (action !== 'CONNECT' && action !== 'DISCONNECT') {
		console.error(`The 'action' verb '${action}' is invalid!`)
		// construct an error message to send back via the 'callback' function
		outgoingMessage = {
			sender: user.type,
			recipient: recipient,
			action: 'ERROR',
			payload: {
				roomId: roomId,
				clientId: user.id,
			},
		}
		// send a POST request to the pusher server with the constructed error message
		connectionHandler(outgoingMessage, (responseMessage: NextResponse<ResponseBody>) => {
			callback(responseMessage)
		})
	} else {
		// construct the request
		outgoingMessage = {
			sender: user.type,
			recipient: recipient,
			action: action,
			payload: {
				roomId: roomId,
				clientId: user.id,
			},
		}
		// send a POST request to the pusher server with the constructed message
		connectionHandler(outgoingMessage, (responseMessage: NextResponse<ResponseBody>) => {
			callback(responseMessage)
		})
	}
}

// using this fixes the INVALID URL error that randomly gets thrown when refreshing the page
const dataURL = 'http://localhost:3000/api/pusher/occupancy'

export async function connectionHandler(
	outgoingMessage: MessageDefinition<ConnectionKeyDefinition>,
	callback: (responseMessage: NextResponse<ResponseBody>) => void
) {
	try {
		const response = await fetch(dataURL, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(outgoingMessage),
		})
		const responseMessage: NextResponse<ResponseBody> = await response.json()
		callback(responseMessage)
	} catch (error) {
		console.error(`Error in POST request to update connection for room ${outgoingMessage.payload.roomId}`, error)
	}
}
