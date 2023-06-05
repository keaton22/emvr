import type { NextApiRequest, NextApiResponse } from 'next'
import { pusherServer } from '~/pages/lib/pusher'
import { VisualKey } from '~/definitions/stimuli/visual'
import { StimuliVerbDefinition } from '~/definitions/webSocketsApi/message'

export default async function handler(request: NextApiRequest, response: NextApiResponse) {
	const { sender, recipient, action, payload }  = request.body

    await pusherServer.trigger(VisualKey, action, {
        sender: sender,
        recipient: recipient,
        payload: {
            roomId: payload.roomId,
            data: {
                isDisabled: payload.data.isDisabled, 
                color: payload.data.color    
            }
        }
    })

	response.status(200).json({ message: 'completed' })
}
