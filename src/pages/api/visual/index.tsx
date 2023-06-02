import type { NextApiRequest, NextApiResponse } from 'next'
import { pusherServer } from '~/pages/lib/pusher'
import { VisualKey } from '~/definitions/stimuli/visual'

export default async function handler(request: NextApiRequest, response: NextApiResponse) {
	const { isDisabled, color }  = request.body

    await pusherServer.trigger(VisualKey, 'state change', {
        isDisabled: isDisabled, 
        color: color
    })

	response.status(200).json({ message: 'completed' })
}
