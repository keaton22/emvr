import Pusher from 'pusher'
import type { NextRequest, NextResponse } from 'next/server';
// import Channels from 'pusher'

const pusher = new Pusher({
	appId: process.env.APP_ID!,
	key: process.env.NEXT_PUBLIC_KEY!,
	secret: process.env.SECRET!,
	cluster: process.env.NEXT_PUBLIC_CLUSTER!,
	useTLS: true,
})

export default async function handler(req: any, res: any) {
	const data = req.body

	await pusher.trigger('my-channel', 'my-event', {
        data: data
	})

    res.status(200).json({ message: 'completed'})
}

