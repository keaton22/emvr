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
	// ! How to fix this?
	const { roomId }: any = useParams()
	const [isConnected, setIsConnected] = useState<boolean>(false)

	useEffect(() => {
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		} else {
			// initialize a new pusher client instance with the params updated to the user type PILOT
			const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
				cluster: process.env.NEXT_PUBLIC_CLUSTER!,
				forceTLS: true,
				enabledTransports: ['ws'],
				authEndpoint: `api/pusher/auth`,
				auth: { params: { sender: 'PILOT', roomId: roomId, action: 'CONNECT', recipient: 'SERVER' } },
			})

			// subscribe to the presence channel via 'api/pusher/auth'
			const presenceChannel = pusherClient.subscribe('presence-' + roomId) as PresenceChannel

			// if the authorization succeeds, set the state of connection to true so that the PILOT is allowed to view the page & send messages
			presenceChannel.bind('pusher:subscription_succeeded', () => {
				setIsConnected(true)
			})

            // unsubscribe from the presence channel when you leave or disconnect from the page
			return () => {
				pusherClient.unsubscribe('presence-' + roomId)
			}
		}
	}, [])

	// if the roomId is invalid, show the equivalent of a 404 page
	if (roomId === undefined) {
		return <span>Invalid Room</span>
	} else if (!isConnected) {
		return <h1>Your connection has not been approved! 🛑 </h1>
	}

	// ! These styled components don't correctly load in this codebase, but I tested with Jordan's branch and it does display correctly, waiting for
	// ! the merge into my branch to show the styled control panel elements
	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>
			<VisualControlPanel
				roomId={roomId}
				isConnected={isConnected}
			/>
			<AudioControlPanel
				roomId={roomId}
				isConnected={isConnected}
			/>
			<HapticControlPanel
				roomId={roomId}
				isConnected={isConnected}
			/>
			<SpeedSlider
				roomId={roomId}
				isConnected={isConnected}
			/>
		</div>
	)
}
