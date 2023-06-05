import { MessageDefinition, StimuliPayloadDefinition } from '~/definitions/webSocketsApi/message'
import { StimuliKeyDefinition } from '~/definitions/stimuli/_stimuli'
import { SpeedKey, defaultSpeedDefinition, SpeedKeyDefinition } from '~/definitions/stimuli/speed'


export default async function stimuliHandler(
	key: StimuliKeyDefinition,
	roomId: string,
	isDisabled: boolean,
	stimuliData: any
) {
	const stimuliOptions =
		// if the key is audio
		key === 'AUDIO'
			? // return the setting for volume
			  { volume: stimuliData }
			: // if the key is visual
			key === 'VISUAL'
			? // return the setting for color
			  { color: stimuliData }
			: // if the key is haptic
			key === 'HAPTIC'
			? // return the setting for intensity
			  { intensity: stimuliData }
			: // if the key is speed
			key === 'SPEED'
			? // return the setting for speed
			  { speed: stimuliData }
			: null

	const pusherMessage: MessageDefinition<StimuliKeyDefinition> = {
		sender: 'PILOT',
		recipient: 'SERVER',
		action: 'REQUEST',
		stimuliKey: key,
		payload: {
			roomId: roomId,
			data: {
				// ...defaultHapticDefinition,
				isDisabled: isDisabled,
				stimuliOptions,
			},
		},
	}
	await fetch('/api/pusher/stimuli', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify(pusherMessage),
	})
		.then((response) => response.json())
		.then((data) => {
			console.log('successful POST request for haptic state change', data)
		})
		.catch((error) => {
			console.error('Error in POST request', error)
		})
}
