import { pusherServer, pusherClient } from '~/lib/pusher'
import { NextResponse } from 'next/server'

export async function POST(request: any) {
	// console.log(pusherClient.connection.socket_id)
	const { socket_id, channel_name } = await request.json()

	console.log('request socketId', socket_id, channel_name)
	const user = {
		id: 'some_id',
	}

	let response = {}

	try {
		if (socket_id !== undefined) {
			const authResponse = pusherServer.authorizeChannel(socket_id, channel_name)
			console.log('AUTH RESPONSE', authResponse)
			return (response = NextResponse.json(authResponse))
		} else {
			console.log('socket id is null')
		}
	} catch (error) {
		console.error('error occurred', error)
	}

	return response
}
