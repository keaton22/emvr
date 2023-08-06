import PusherServer from 'pusher'
import PusherClient from 'pusher-js'
import { OccupancyChannelKeyDefinition } from '~/definitions/occupancy/_occupancy'
import { ClientNounDefinition } from '~/definitions/pusherApi/message'
import { OccpuancyRequestPayloadDefinition } from '~/definitions/pusherApi/request'

// pusher server configuration
export const pusherServer = new PusherServer({
	appId: process.env.APP_ID!,
	key: process.env.NEXT_PUBLIC_KEY!,
	secret: process.env.SECRET!,
	cluster: process.env.NEXT_PUBLIC_CLUSTER!,
	useTLS: true,
})

// pusher 'connection' client
export function createPusherConnectionClient(): PusherClient {
	return new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
		cluster: process.env.NEXT_PUBLIC_CLUSTER!,
		forceTLS: true,
		enabledTransports: ['ws'],
		channelAuthorization: {
			endpoint: 'api/pusher/connection',
			transport: 'ajax',
		},
	})
}

// pusher 'occupancy' client
export function createPusherOccupancyClient(
	roomId: OccupancyChannelKeyDefinition,
	userType: ClientNounDefinition
): PusherClient {
	return new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
		cluster: process.env.NEXT_PUBLIC_CLUSTER!,
		forceTLS: true,
		enabledTransports: ['ws'],
		channelAuthorization: {
			endpoint: 'api/pusher/occupancy',
			transport: 'ajax',
			params: {
				roomId: roomId,
				userType: userType,
			} satisfies OccpuancyRequestPayloadDefinition,
		},
	})
}
