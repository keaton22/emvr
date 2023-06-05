import type { NextApiRequest, NextApiResponse } from 'next'
import { pusherServer } from '~/pages/lib/pusher'
import { MessageDefinition } from '~/definitions/webSocketsApi/message'
import { StimuliKeyDefinition } from '~/definitions/stimuli/_stimuli'

function createStimuliMessage(stimuliKey: StimuliKeyDefinition, incomingMessage: MessageDefinition<typeof stimuliKey>) {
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
                stimuliKey: incomingMessage.stimuliKey,
				payload: incomingMessage.payload,
			}
			break
		// if it's a 'respond', then it came from the 'passenger', and it's going to the 'pilot'
		case 'RESPOND':
			outgoingMessage = {
				sender: 'SERVER',
				recipient: 'PILOT',
				action: 'RESPOND',
                stimuliKey: incomingMessage.stimuliKey,
				payload: incomingMessage.payload,
			}
			break
		// else, it's an error
		default:
			console.error("The 'action' sent in the websocket message isn't valid")
			// create a custom error message to send back to the original sender
			outgoingMessage = {
				sender: 'SERVER',
				recipient: incomingMessage.sender,
                stimuliKey: incomingMessage.stimuliKey,
				action: 'ERROR',
				payload: incomingMessage.payload,
			}
			break
	}
	return outgoingMessage
}

export default async function stimuliHandler(request: NextApiRequest, response: NextApiResponse) {
    const { action, stimuliKey } = request.body

    // use `satisfies` parameter?
    const outgoingMessage = createStimuliMessage(stimuliKey, request.body)
    console.log('outgoing message >>> ', outgoingMessage)

    //! SEND THIS TO THE SPECIFIC ROOM DEFINED IN ROOMID PARAMS
    // trigger a response to the requested stimuli key change
    await pusherServer.trigger(stimuliKey, action, outgoingMessage)

    response.status(200).json({ message: 'success' })
}