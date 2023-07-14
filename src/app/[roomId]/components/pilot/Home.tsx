'use client'
import VisualControlPanel from './VisualControlPanel'
import HapticControlPanel from './HapticControlPanel'
import AudioControlPanel from './AudioControlPanel'
import SpeedSlider from './SpeedSlider'
import { useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { PresenceChannel } from 'pusher-js'
import PusherClient from 'pusher-js'

export default function PilotHome() {
	const params = useParams() as Record<string, string>
	const roomId: string | undefined = params.roomId
	const [isConnected, setIsConnected] = useState<boolean>(false)

	useEffect(() => {
		if (params.roomId === undefined) {
            throw new Error(`The 'roomId' in the URL query parameters is missing or is not a valid string`)
		} else {
			// initialize a new pusher client instance with the params updated to the user type PILOT
			const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
				cluster: process.env.NEXT_PUBLIC_CLUSTER!,
				forceTLS: true,
				enabledTransports: ['ws'],
				authEndpoint: `api/pusher/auth`,
				auth: { params: { sender: 'PILOT', roomId: params.roomId, action: 'CONNECT', recipient: 'SERVER' } },
			})

			// subscribe to the presence channel via 'api/pusher/auth'
			const presenceChannel = pusherClient.subscribe('presence-occupancy') as PresenceChannel

			// if the authorization succeeds, set the state of connection to true so that the PILOT is allowed to view the page & send messages
			presenceChannel.bind('pusher:subscription_succeeded', () => {
				setIsConnected(true)
			})

			// unsubscribe from the presence channel when you leave or disconnect from the page
			return () => {
                if (params.roomId === undefined) {
                    throw new Error(`The 'roomId' in the URL query parameters is missing or is not a valid string`)
                }
				pusherClient.unsubscribe(`presence-${params.roomId}`)
			}
		}
	}, [params.roomId])

	// if the roomId is invalid, show the equivalent of a 404 page
	if (params.roomId === undefined) {
		return <span>Invalid Room</span>
	} else if (!isConnected) {
		return <h1>Your connection has not been approved! 🛑 </h1>
	}

	return (
		<div className="flex flex-col items-center gap-6">
			<h2 className="mb-4 text-center font-poppins">PILOT CONTROLS</h2>
			<div>
				<VisualControlPanel
					roomId={params.roomId}
					isConnected={isConnected}
				/>
			</div>
			<div>
				<AudioControlPanel
					roomId={params.roomId}
					isConnected={isConnected}
				/>
			</div>
			<div>
				<HapticControlPanel
					roomId={params.roomId}
					isConnected={isConnected}
				/>
			</div>
			<div>
				<SpeedSlider
					roomId={params.roomId}
					isConnected={isConnected}
				/>
			</div>
		</div>
	)
}
