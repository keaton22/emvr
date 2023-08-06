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

	// watch for updates to the 'params.roomId'
	useEffect(() => {
		if (params.roomId === undefined) {
			throw new Error(`the 'roomId' in the URL query parameters is missing or is not a valid string`)
		}

		// create a variable of the full name of the room channel and
		// asset that it's somewhere between "private-1" and "private-4"
		setConnectionChannelName(`private-${params.roomId}` as ConnectionChannelKeyDefinition)
	}, [params.roomId])

			}



		return () => {
			}
		}

	// if the roomId is invalid, show the equivalent of a 404 page
	if (params.roomId === undefined) {
		return <span>Invalid Room</span>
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
