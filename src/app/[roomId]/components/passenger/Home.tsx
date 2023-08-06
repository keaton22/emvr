'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Canvas } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import { VRButton, XR } from '@react-three/xr'
import VirtualHeadphones from './VirtualHeadphones'
import Sphere from './Sphere'
import MotionControllers from './MotionControllers'
import { defaultSpeedDefinition, SpeedKey, SpeedKeyDefinition } from '~/definitions/stimuli/speed'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import PusherClient, { PresenceChannel } from 'pusher-js'
import PrivateChannel from 'pusher-js/types/src/core/channels/private_channel'
import { calculateDuration } from '~/utils'
import { useInterval } from 'usehooks-ts'
import { ConnectionChannelKeyDefinition, ConnectionChannelKeys } from '~/definitions/connection/_connection'
import { OccupancyHomeChannelKey } from '~/definitions/occupancy/_occupancy'
import { createPusherConnectionClient, createPusherOccupancyClient } from '~/lib/pusher'

export default function PassengerHome() {
	const params = useParams() as Record<string, string>
	const [isImmersionStarted, setIsImmersionStarted] = useState(false)
	const [isPaused, setIsPaused] = useState<boolean>(defaultSpeedDefinition.isPaused)
	const maxDuration = 3000
	const [oscillationDuration, setOscillationDuration] = useState<number>(
		calculateDuration(defaultSpeedDefinition.speed, maxDuration)
	)
	const [isLeftOscillation, setIsLeftOscillation] = useState(true)
	const [pusherConnectionClient, setPusherConnectionClient] = useState<PusherClient>()
	const [pusherOccupancyClient, setPusherOccupancyClient] = useState<PusherClient>()
	const [pusherConnectionChannel, setPusherConnectionChannel] = useState<PrivateChannel>()
	const [pusherOccpancyChannel, setPusherOccpancyChannel] = useState<PresenceChannel>()
	const [connectionChannelName, setConnectionChannelName] = useState<ConnectionChannelKeyDefinition>()

	// when the page loads, initialize a pusher instance and update the connection
	useEffect(() => {
		if (params.roomId === undefined) {
			throw new Error(`the 'roomId' in the URL query parameters is missing or is not a valid string`)
		}
		// otherwise, initialize a new pusher client instance with the params updated to the user type PASSENGER
		const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
			cluster: process.env.NEXT_PUBLIC_CLUSTER!,
			forceTLS: true,
			enabledTransports: ['ws'],
			authEndpoint: `api/pusher/auth`,
			auth: { params: { sender: 'PASSENGER', roomId: params.roomId, action: 'CONNECT', recipient: 'SERVER' } },
		})

		// subscribe to the presence channel via 'api/pusher/auth'
		const presenceChannel = pusherClient.subscribe('presence-occupancy') as PresenceChannel

		// if the authorization to the presence channel succeeds, set the state of connection to true so that the client can view the page and receive messages
		presenceChannel.bind('pusher:subscription_succeeded', () => {
			if (params.roomId === undefined) {
				throw new Error('')
			}
			// open up the room because the connection was authorized
			setIsConnected(true)
			// subscribe to the specified channel designated by the roomId to receive stimuli messages
			const passengerChannel = pusherClient.subscribe(`${params.roomId}`)
			// listen for updates to 'speed' stimuli
			passengerChannel.bind(SpeedKey, function (message: MessageDefinition<SpeedKeyDefinition>) {
				const incomingSpeedOptions = message.payload.data
				setIsPaused(message.payload.data.isPaused)
				setOscillationDuration(calculateDuration(incomingSpeedOptions.speed, maxDuration))
			})
		})

		// unsubscribe from the presence channel when you leave or disconnect from the page
		return () => {
			if (params.roomId === undefined) {
				throw new Error(`the 'roomId' in the URL query parameters is missing or is not a valid string`)
			}
			pusherClient.unsubscribe(`presence-occupancy`)
			pusherClient.unsubscribe(`${params.roomId}`)
		}
	}, [params.roomId])

	// control the pace of oscillation for all stimuli
	useInterval(
		() => {
			setIsLeftOscillation((previousValue) => !previousValue)
		},
		isImmersionStarted ? oscillationDuration : null
	)

	// if the roomId is invalid, show the equivalent of a 404 page
	if (params.roomId === undefined) {
		return <span>Invalid Room</span>
	} else if (!isConnected) {
		return <h1>Your connection has not been approved! 🛑 </h1>
	}

	return (
		<>
			<VRButton onClick={() => setIsImmersionStarted(true)} />
			<Canvas>
				<XR foveation={0}>
					{isImmersionStarted ? (
						<VirtualHeadphones
							isImmersionStarted={isImmersionStarted}
							isLeftOscillation={isLeftOscillation}
							roomId={params.roomId}
							isPaused={isPaused}
						/>
					) : null}
					<Sphere
						position={null}
						isLeftOscillation={isLeftOscillation}
						oscillationDuration={oscillationDuration}
						roomId={params.roomId}
						isPaused={isPaused}
					/>
					<MotionControllers
						isLeftOscillation={isLeftOscillation}
						oscillationDuration={oscillationDuration}
						roomId={params.roomId}
						isPaused={isPaused}
					/>
					<Environment
						background={true}
						files={['left.png', 'right.png', 'top.png', 'bottom.png', 'back.png', 'front.png']}
						path="/environments/space/"
					/>
					{/* <Button /> */}
					{/* mip mapping issue with stars? */}
					<Stars
						radius={0}
						count={2000}
						factor={0}
						speed={0}
						fade={false}
					/>
					<pointLight position={[15, 15, 15]} />
					<ambientLight />
				</XR>
			</Canvas>
		</>
	)
}
