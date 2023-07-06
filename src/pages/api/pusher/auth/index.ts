import { NextResponse } from 'next/server'
import { NextApiRequest, NextApiResponse } from 'next'
import { pusherServer } from '~/lib/pusher'
import { updateConnection } from '~/utils'
import { ResponseBody } from '~/definitions/pusherApi/message'
import { prisma } from '~/lib/prisma'
import { createUser } from '~/app/prisma-actions'
import { ChannelAuthResponse, PresenceChannelData } from 'pusher'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
	const { socket_id, channel_name, sender, roomId, action, recipient } = req.body

	const presenceData: PresenceChannelData = {
		user_id: socket_id,
		user_info: {
			type: sender,
		},
	}
	let responseMessage: ResponseBody | ChannelAuthResponse | null = null


	const newUser = await createUser(sender, socket_id)
		.catch((error) => {
			console.error('error in creating user', error)
		})
		.finally(async () => {
			await prisma.$disconnect()
		})

	if (newUser !== undefined) {
        console.log('NEW USER', newUser)
		if (roomId === 'HOME') {
			try {
				const auth = pusherServer.authorizeChannel(socket_id, channel_name, presenceData)
				console.log('auth in home', auth)
				responseMessage = auth
			} catch (error) {
				responseMessage = {
					status: 404,
					message: `authorization to the channel failed: ${error}`,
				}
			}
			return res.send(responseMessage)
			// if a user is attempting to access a room, send the params to update their connection with the newUser creation data
		} else {
			updateConnection(roomId, newUser, recipient, action, (callback: NextResponse<ResponseBody>) => {
				// if the server responds that the user can join the requested room, go ahead and authorize them
				if (callback.status === 200) {
					try {
						const auth = pusherServer.authorizeChannel(socket_id, channel_name, presenceData)
						console.log('auth in room', auth)
						responseMessage = auth
					} catch (error) {
						responseMessage = {
							status: 404,
							message: `authorization to the channel failed: ${error}`,
						}
					}
				}
				// if the server responds with anything other than a 200 status code, return the error message
				else {
					responseMessage = {
						status: callback.status,
						message: `error in updating connection to ${roomId}`,
					}
				}
				return res.send(responseMessage)
			})
		}
	} else {
		return res.send(responseMessage)
	}
}


