import PusherServer from 'pusher'
import PusherClient from 'pusher-js'

export const pusherServer = new PusherServer({
	appId: process.env.APP_ID!,
	key: process.env.NEXT_PUBLIC_KEY!,
	secret: process.env.SECRET!,
	cluster: process.env.NEXT_PUBLIC_CLUSTER!,
	useTLS: true,
})

export const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
	cluster: process.env.NEXT_PUBLIC_CLUSTER!,
	forceTLS: true,
	enabledTransports: ['ws'],
    // authEndpoint: `api/pusher/auth`,
    // auth: { params: { sender: 'USER', roomId: 'HOME', action: 'CONNECT', recipient: 'SERVER' } },
})

// ! Multiple connection persistence issue
// https://support.pusher.com/hc/en-us/articles/4412005664273