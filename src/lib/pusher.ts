import PusherServer from 'pusher'
import PusherClient from 'pusher-js'

export const pusherServer = new PusherServer({
	appId: process.env.APP_ID!,
	key: process.env.NEXT_PUBLIC_KEY!,
	secret: process.env.SECRET!,
	cluster: process.env.NEXT_PUBLIC_CLUSTER!,
	useTLS: true,
})

// this is being used within Passenger stimuli components after `auth` occurs
export const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
	cluster: process.env.NEXT_PUBLIC_CLUSTER!,
	forceTLS: true,
	enabledTransports: ['ws'],
})
