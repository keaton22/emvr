import { NextResponse } from 'next/server'
import { NextApiRequest, NextApiResponse } from 'next'
import { pusherServer } from '~/lib/pusher'
import { updateConnection } from '~/utils'
import { User } from '~/definitions/occupancy/_occupancy'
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

	const newUser = await createUser(sender, socket_id, (newUser: User) => {
		if (roomId === 'HOME') {
			try {
				const auth = pusherServer.authorizeChannel(socket_id, channel_name, presenceData)
				return (responseMessage = auth)
			} catch (error) {
				return (responseMessage = {
					status: 404,
					message: `authorization to the channel failed: ${error}`,
				})
			}
			// if a user is attempting to access a room, send the params to update their connection with the newUser creation data
		} else {
			updateConnection(roomId, newUser, recipient, action, (callback: NextResponse<ResponseBody>) => {
				// if the server responds that the user can join the requested room, go ahead and authorize them
				if (callback.status === 200) {
					try {
						const auth = pusherServer.authorizeChannel(socket_id, channel_name, presenceData)
						return (responseMessage = auth)
					} catch (error) {
						return (responseMessage = {
							status: 404,
							message: `authorization to the channel failed: ${error}`,
						})
					}
				}
				// if the server responds with anything other than a 200 status code, return the error message
				else {
					return (responseMessage = {
						status: callback.status,
						message: `error in updating connection to ${roomId}`,
					})
				}
			})
		}
	})
		.catch((error) => {
			console.error('error in creating user', error)
		})
		.finally(async () => {
			await prisma.$disconnect()
		})

	return res.send(responseMessage)
}
