'use client'
import { useState, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { VRButton, XR } from '@react-three/xr'
import VirtualHeadphones from './VirtualHeadphones'
import Sphere from './Sphere'
import MotionControllers from './MotionControllers'
import PreviewCamera from './PreviewCamera'
import { defaultSpeedDefinition, SpeedKey, SpeedKeyDefinition } from '~/definitions/stimuli/speed'
import { useParams } from 'next/navigation'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import PusherClient, { PresenceChannel } from 'pusher-js'
import PrivateChannel from 'pusher-js/types/src/core/channels/private_channel'
import { calculateDuration } from '~/utils'
import { useInterval } from 'usehooks-ts'
import { ConnectionChannelKeyDefinition, ConnectionChannelKeys } from '~/definitions/connection/_connection'
import { OccupancyHomeChannelKey } from '~/definitions/occupancy/_occupancy'
import { createPusherConnectionClient, createPusherOccupancyClient } from '~/lib/pusher'
import Button from '~/components/Button'
import Beach from '~/app/[roomId]/components/passenger/spaces/Beach'
import Mountains from '~/app/[roomId]/components/passenger/spaces/Mountains'
import OuterSpace from '~/app/[roomId]/components/passenger/spaces/OuterSpace'
import Forest from '~/app/[roomId]/components/passenger/spaces/Forest'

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
	const [pusherOccupancyChannel, setPusherOccupancyChannel] = useState<PresenceChannel>()
	const [connectionChannelName, setConnectionChannelName] = useState<ConnectionChannelKeyDefinition>()
	const [hasConnectionErrorOccurred, setHasConnectionErrorOccurred] = useState(false)

	const [roomId, setRoomId] = useState<number>()

	// Room options: (Beach, Mountains, Outer Space, Forest)
	const rooms = [<Beach key={1} />, <Mountains key={2} />, <OuterSpace key={3} />, <Forest key={4} />]

	// watch for updates to the 'params.roomId'
	useEffect(() => {
		if (params.roomId === undefined) {
			throw new Error(`the 'roomId' in the URL query parameters is missing or is not a valid string`)
		}

		setRoomId(Number(params.roomId) - 1)

		// create a variable of the full name of the room channel and
		// asset that it's somewhere between "private-1" and "private-4"
		setConnectionChannelName(`private-${params.roomId}` as ConnectionChannelKeyDefinition)
	}, [params.roomId])

	// watch for updates to 'connectionChannelName'
	useEffect(() => {
		// if we're not connected to a valid channel, bail
		if (connectionChannelName !== undefined) {
			console.log(`connection channel changed to '${connectionChannelName}'!`)
			// determine if we're in a valid 'connection' channel / room based on whether
			// or not the 'connectionChannelName' is one of the valid room channels
			const isRoomChannelValid = ConnectionChannelKeys.indexOf(connectionChannelName) !== -1
			// if we're in an invalid channel, log an error
			if (!isRoomChannelValid) {
				console.error(`Connection channel '${connectionChannelName}' is invalid!`)
			}
			// if we're in a valid channel, connect to the 'connection' and 'occupancy' Pusher clients
			else {
				setPusherConnectionClient(createPusherConnectionClient())
				setPusherOccupancyClient(createPusherOccupancyClient(connectionChannelName, 'PASSENGER'))
			}
		}
	}, [connectionChannelName])

	// watch for updates to the 'connection' client
	useEffect(() => {
		// if we're not connected to the Pusher 'connection' channel yet, go ahead and connect
		if (connectionChannelName !== undefined && pusherConnectionClient !== undefined) {
			console.log("attempting to subscribe to the pusher 'connection' channel...")
			setPusherConnectionChannel(pusherConnectionClient.subscribe(connectionChannelName) as PrivateChannel)
		}

		// on lifecycle end
		return () => {
			// if we're connected to a Pusher 'connection' channel, disconnect
			if (pusherConnectionClient !== undefined && connectionChannelName !== undefined) {
				pusherConnectionClient.unsubscribe(connectionChannelName)
				console.log(`passenger unsubscribed from '${connectionChannelName}'!`)
			}
		}
	}, [pusherConnectionClient])

	// watch for updates to the 'occupancy' client
	useEffect(() => {
		// if we're not connected to the Pusher 'occupancy' channel yet, go ahead and connect
		if (pusherOccupancyClient !== undefined) {
			console.log("attempting to subscribe to the pusher 'occupancy' channel...")
			setPusherOccupancyChannel(pusherOccupancyClient.subscribe(OccupancyHomeChannelKey) as PresenceChannel)
		}

		// on lifecycle end
		return () => {
			// if we're connected to a Pusher 'occupancy' channel, disconnect
			if (pusherOccupancyClient !== undefined) {
				pusherOccupancyClient.unsubscribe(OccupancyHomeChannelKey)
				console.log(`passenger unsubscribed from '${OccupancyHomeChannelKey}'!`)
			}
		}
	}, [pusherOccupancyClient])

	// watch for updates to the 'connection' channel
	useEffect(() => {
		// if we're attempting to connect to the 'connection' / room channel
		if (pusherConnectionChannel !== undefined) {
			// if the connection succeeds
			pusherConnectionChannel.bind('pusher:subscription_succeeded', () => {
				console.log("successfully connected to pusher 'connection' channel!")

				// listen for updates to 'pause' events
				pusherConnectionChannel.bind(`client-${SpeedKey}`, (message: MessageDefinition<SpeedKeyDefinition>) => {
					console.log(`${message.payload.stimuliKey} message received`)
					// update the 'paused' state based on the incoming message data
					setIsPaused(message.payload.data.isPaused)
					// update the 'speed' options based on the incoming message data
					const incomingSpeedOptions = message.payload.data
					setOscillationDuration(calculateDuration(incomingSpeedOptions.speed, maxDuration))
				})
			})

			// if this connection fails
			pusherConnectionChannel.bind('pusher:subscription_error', () => {
				console.error(`Failed to connect to the 'connection' channel!`)
				setHasConnectionErrorOccurred(true)
				// if we were connected to the 'occupancy' channel
				if (pusherOccupancyClient !== undefined) {
					// also disconnect from the 'occupancy' channel to prevent desychronization between 'connection' and 'occupancy'
					pusherOccupancyClient.unsubscribe(OccupancyHomeChannelKey)
				}
			})
		}
	}, [pusherConnectionChannel])

	// manage updates to the 'occupancy' channel
	useEffect(() => {
		// if we're attempting to connect to the 'occupancy' channel
		if (pusherOccupancyChannel !== undefined) {
			// if this connection succeeds
			pusherOccupancyChannel.bind('pusher:subscription_succeeded', () => {
				console.log("successfully connected to pusher 'occupancy' channel!")
			})

			// if this connection fails
			pusherOccupancyChannel.bind('pusher:subscription_error', () => {
				console.error(`Failed to connect to the 'connection' channel!`)
				if (pusherConnectionClient !== undefined && connectionChannelName !== undefined) {
					// also disconnect from the 'connection' channel to prevent desychronization between 'occupancy' and 'connection'
					pusherConnectionClient.unsubscribe(connectionChannelName)
				}
			})
		}
	}, [pusherOccupancyChannel])

	// control the pace of oscillation for all stimuli
	useInterval(
		() => {
			setIsLeftOscillation((previousValue) => !previousValue)
		},
		isImmersionStarted ? oscillationDuration : null
	)

	// if the roomId is invalid, show the equivalent of a 404 page
	if (params.roomId === undefined || roomId === undefined) {
		return <span>Invalid Room</span>
	}

	// if we failed to connect to the 'connection' channel
	if (hasConnectionErrorOccurred) {
		return <h1>⛔ Error connecting to this room. Please reload and try again. </h1>
	}

	// if one or both channel types aren't yet connected
	if (pusherConnectionChannel === undefined || pusherOccupancyChannel === undefined) {
		return <h1>Connecting to the room... </h1>
	}

	return (
		<>
			{/* start 'Enter VR' wrapper <Button> */}
			<Button
				intent="primary"
				size="large"
				className="absolute bottom-0 left-1/2 z-10 mb-[10vh] translate-x-[-50%] shadow-[none]"
				element={'button'}
			>
				<VRButton
					onClick={() => setIsImmersionStarted(true)}
					// include the 'style' attribute here to force certain (otherwise-uninherited)
					// CSS properties to be inherited from the <Button> component
					style={{ textTransform: 'inherit', fontWeight: 'inherit', letterSpacing: 'inherit' }}
				/>
			</Button>
			{/* end 'Enter VR' wrapper <Button> */}
			<Canvas style={{ height: '100vh' }}>
				<PreviewCamera />
				<XR foveation={0}>
					{isImmersionStarted ? (
						<VirtualHeadphones
							isImmersionStarted={isImmersionStarted}
							isLeftOscillation={isLeftOscillation}
							roomId={params.roomId}
							isPaused={isPaused}
							pusherConnectionChannel={pusherConnectionChannel}
						/>
					) : null}
					<Sphere
						position={null}
						isLeftOscillation={isLeftOscillation}
						oscillationDuration={oscillationDuration}
						roomId={params.roomId}
						isPaused={isPaused}
						pusherConnectionChannel={pusherConnectionChannel}
					/>
					<MotionControllers
						isLeftOscillation={isLeftOscillation}
						oscillationDuration={oscillationDuration}
						roomId={params.roomId}
						isPaused={isPaused}
						pusherConnectionChannel={pusherConnectionChannel}
					/>
					{rooms[roomId]}
				</XR>
			</Canvas>
		</>
	)
}
