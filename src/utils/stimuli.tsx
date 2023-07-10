import { MessageDefinition } from '~/definitions/pusherApi/message'
import { StimuliKeyDefinition } from '~/definitions/stimuli/_stimuli'
import { Vector3 } from 'three'

// convert the value continuum of "speed" away from "0 to 1" and into "1 to 0"
// so that the "duration" value is smaller as the "speed" value increases
export function calculateDuration(speed: number, maxDuration: number) {
	const speedReciprocal = 1 / (speed + 0.01)
	const speedInverse = speedReciprocal / 10
	return speedInverse * maxDuration
}

export function makeAnimatableVector3(x: number, y: number, z: number): Vector3 {
	return [x, y, z] as any as Vector3
}

export function createStimuliMessage(
	stimuliKey: StimuliKeyDefinition,
	incomingMessage: MessageDefinition<typeof stimuliKey>
) {
	// create an empty outgoingMessage that we can populate dynamically depending on the message's 'action'
	let outgoingMessage: MessageDefinition<typeof stimuliKey>

	// structure the outgoingMessage differently depending on what the incomingMessage's 'action' was
	switch (incomingMessage.action) {
		// if it's a 'request', then it came from the 'pilot', and it's going to the 'passenger'
		case 'REQUEST':
			outgoingMessage = {
				sender: 'SERVER',
				recipient: 'PASSENGER',
				action: 'REQUEST',
				payload: incomingMessage.payload,
			}
			break
		// if it's a 'respond', then it came from the 'passenger', and it's going to the 'pilot'
		case 'RESPOND':
			outgoingMessage = {
				sender: 'SERVER',
				recipient: 'PILOT',
				action: 'RESPOND',
				payload: incomingMessage.payload,
			}
			break
		// else, it's an error
		default:
			console.error("The 'action' sent in the pusher message isn't valid")
			// create a custom error message to send back to the original sender
			outgoingMessage = {
				sender: 'SERVER',
				recipient: incomingMessage.sender,
				action: 'ERROR',
				payload: incomingMessage.payload,
			}
			break
	}
	return outgoingMessage
}

export async function stimuliHandler(pusherMessage: MessageDefinition<StimuliKeyDefinition>) {
	try {
		const response = await fetch('/api/pusher/stimuli', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(pusherMessage),
		})
		const message: MessageDefinition<StimuliKeyDefinition> = await response.json()
		console.log(message)
	} catch {
		console.error(`error in POST request to update ${pusherMessage.payload.stimuliKey}`)
	}
}
