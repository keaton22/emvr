import { NextApiRequest, NextApiResponse } from 'next'
import { ChannelAuthResponse, PresenceChannelData } from 'pusher'
import { OccupancyRequestPayloadDefinition, OccupancyRequestBodyDefinition } from '~/definitions/pusherApi/request'
import { pusherServer } from '~/lib/pusher'

export default function handler(request: NextApiRequest, response: NextApiResponse) {
	// coerce the 'request.body' into an 'OccupancyRequestBodyDefinition' to make ESLint happy
	const requestBody: OccupancyRequestBodyDefinition = request.body as OccupancyRequestBodyDefinition
	let outgoingResponse: ChannelAuthResponse | string = 'ERROR!'

	// handle sending an authorization message back to the client
	try {
		outgoingResponse = pusherServer.authorizeChannel(requestBody.socket_id, requestBody.channel_name, {
			user_id: requestBody.socket_id,
			user_info: {
				roomId: requestBody.roomId,
				userType: requestBody.userType,
			} satisfies OccupancyRequestPayloadDefinition,
		} satisfies PresenceChannelData)
		console.log(
			`new user with user_id '${requestBody.socket_id}' connecting to the 'occupancy' channel!`,
			outgoingResponse
		)
	} catch {
		console.error(
			`Client with user_id '${requestBody.socket_id}' failed to connect to the 'occupancy' pusher channel!`
		)
	}

	// send the message
	response.send(outgoingResponse)
}
