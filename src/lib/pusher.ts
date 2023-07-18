import PusherServer from 'pusher'
import PusherClient from 'pusher-js'

export const pusherServer = new PusherServer({
	appId: process.env.APP_ID!,
	key: process.env.NEXT_PUBLIC_KEY!,
	secret: process.env.SECRET!,
	cluster: 'us2',
	useTLS: true,
})

// this is being used within Passenger stimuli components after `auth` occurs
export const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
	cluster: 'us2',
	forceTLS: true,
	enabledTransports: ['ws'],
})
