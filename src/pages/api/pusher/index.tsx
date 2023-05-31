import Pusher from 'pusher'
// import Channels from 'pusher'

const channels = new Pusher({
	appId: process.env.APP_ID!,
	key: process.env.NEXT_PUBLIC_KEY!,
	secret: process.env.SECRET!,
	cluster: process.env.NEXT_PUBLIC_CLUSTER!,
	useTLS: true,
})

export default function handler(req: any, res: any) {
	const data = req.body
	channels.trigger('my-channel', 'my-event', {
		message: 'hello world',
        data: data
	})
    res.status(200).send('status ok')
}