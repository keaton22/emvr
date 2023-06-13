import { MessageDefinition } from '~/definitions/webSocketsApi/message'
import { StimuliKeyDefinition } from '~/definitions/stimuli/_stimuli'

export default async function stimuliHandler(pusherMessage: MessageDefinition<StimuliKeyDefinition>) {
	try {
		const response = await fetch('/api/pusher/stimuli', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(pusherMessage),
		})
		const message = await response.json()
		console.log(message)
	} catch {
		console.error(`Error in POST request to update ${pusherMessage.payload.stimuliKey}`)
	}
}
