import { NextApiRequest } from 'next'
import { NextRequest, NextResponse } from 'next/server'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { StimuliKeyDefinition } from '~/definitions/stimuli/_stimuli'
import { pusherServer } from '~/lib/pusher'
import { createStimuliMessage } from '~/utils'

export async function POST(request: NextRequest) {
	const incomingMessage = (await request.json()) as MessageDefinition<StimuliKeyDefinition>

	const outgoingMessage = createStimuliMessage(incomingMessage.payload.stimuliKey, incomingMessage)

	// trigger a response to the requested room to the specific stimuli component with the updated changes
	await pusherServer
		.trigger(incomingMessage.payload.roomId, incomingMessage.payload.stimuliKey, outgoingMessage)
		.catch((error) => {
			throw new Error('unable to trigger stimuli update to the requested room')
		})

	return NextResponse.json(outgoingMessage)
}
