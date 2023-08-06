'use client'
import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import VisualControlPanel from './VisualControlPanel'
import HapticControlPanel from './HapticControlPanel'
import AudioControlPanel from './AudioControlPanel'
import SpeedControlPanel from './SpeedControlPanel'
import { defaultSpeedDefinition } from '~/definitions/stimuli/speed'
import { ConnectionChannelKeyDefinition, ConnectionChannelKeys } from '~/definitions/connection/_connection'
import PusherClient, { PresenceChannel } from 'pusher-js'
import PrivateChannel from 'pusher-js/types/src/core/channels/private_channel'
import { OccupancyHomeChannelKey } from '~/definitions/occupancy/_occupancy'
import { createPusherConnectionClient, createPusherOccupancyClient } from '~/lib/pusher'

export default function PilotHome() {
	const isInitialRender = useRef(true)
	const params = useParams() as Record<string, string>
	const [isPaused, setIsPaused] = useState<boolean>(defaultSpeedDefinition.isPaused)
	const [pusherConnectionClient, setPusherConnectionClient] = useState<PusherClient>()
	const [pusherOccupancyClient, setPusherOccupancyClient] = useState<PusherClient>()
	const [pusherConnectionChannel, setPusherConnectionChannel] = useState<PrivateChannel>()
	const [pusherOccpancyChannel, setPusherOccpancyChannel] = useState<PresenceChannel>()
	const [connectionChannelName, setConnectionChannelName] = useState<ConnectionChannelKeyDefinition>()

	useEffect(() => {
		if (params.roomId === undefined) {
			throw new Error(`the 'roomId' in the URL query parameters is missing or is not a valid string`)
		}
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
			if (params.roomId === undefined) {
                throw new Error(`the 'roomId' in the URL query parameters is missing or is not a valid string`)
			}

			setIsConnected(true)
			const pilotChannel = pusherClient.subscribe(params.roomId)

			// listen for updates to pause events
			pilotChannel.bind(SpeedKey, function (message: MessageDefinition<SpeedKeyDefinition>) {
				setIsPaused(message.payload.data.isPaused)
			})
		})

		// unsubscribe from the presence channel when you leave or disconnect from the page
		return () => {
			if (params.roomId === undefined) {
                throw new Error(`the 'roomId' in the URL query parameters is missing or is not a valid string`)
			}
			pusherClient.unsubscribe(`presence-occupancy`)
			pusherClient.unsubscribe(params.roomId)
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
					isPaused={isPaused}
					isConnected={isConnected}
					isInitialRender={isInitialRender}
				/>
			</div>
			<div>
				<AudioControlPanel
					roomId={params.roomId}
					isPaused={isPaused}
					isConnected={isConnected}
					isInitialRender={isInitialRender}
				/>
			</div>
			<div>
				<HapticControlPanel
					roomId={params.roomId}
					isPaused={isPaused}
					isConnected={isConnected}
					isInitialRender={isInitialRender}
				/>
			</div>
			<div>
				<SpeedControlPanel
					roomId={params.roomId}
					isConnected={isConnected}
					isInitialRender={isInitialRender}
				/>
			</div>
		</div>
	)
}
