import { NextApiRequest, NextApiResponse } from 'next'
import { ChannelAuthResponse } from 'pusher'
import { ConnectionChannelKeys } from '~/definitions/connection/_connection'
import { ConnectionRequestBodyDefinition } from '~/definitions/pusherApi/request'
import { pusherServer } from '~/lib/pusher'

export default function handler(request: NextApiRequest, response: NextApiResponse) {
	// coerce the 'request.body' into a 'ConnectionRequestBodyDefinition' to make ESLint happy
	const requestBody: ConnectionRequestBodyDefinition = request.body as ConnectionRequestBodyDefinition
	let outgoingResponse: ChannelAuthResponse | string = 'ERROR!'
	const validRoomIds = ConnectionChannelKeys

	// if the current roomId (i.e. the 'channel_name') isn't one of the expected roomIds, then throw an error
	const isRoomIdValid = validRoomIds.indexOf(requestBody.channel_name) !== -1
	if (!isRoomIdValid) {
		throw new Error("Invalid 'roomId'!")
	}

	// handle sending requests back to the client
	try {
		outgoingResponse = pusherServer.authorizeChannel(requestBody.socket_id, requestBody.channel_name)
		console.log(
			`new user with user_id '${requestBody.socket_id}' connecting to the 'connection' channel called '${requestBody.channel_name}'!`,
			outgoingResponse
		)
	} catch {
		console.error(
			`Client with user_id '${requestBody.socket_id}' failed to connect to the '${requestBody.channel_name}' pusher channel!`
		)
	}

	// send the message
	response.send(outgoingResponse)
}
