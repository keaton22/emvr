import { NextRequest, NextResponse } from 'next/server'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { StimuliKeyDefinition } from '~/definitions/stimuli/_stimuli'
import { pusherServer } from '~/lib/pusher'
import { createStimuliMessage } from '~/utils'

export async function POST(request: NextRequest) {
	const incomingMessage = (await request.json()) as MessageDefinition<StimuliKeyDefinition>

	const outgoingMessage = createStimuliMessage(incomingMessage.payload.stimuliKey, incomingMessage)

	// trigger a response to the requested room to the specific stimuli component with the updated changes
	pusherServer
		.trigger(incomingMessage.payload.roomId, incomingMessage.payload.stimuliKey, outgoingMessage)
		.catch(() => {
			throw new Error('unable to send stimuli message')
		})

	return NextResponse.json(outgoingMessage)
}
