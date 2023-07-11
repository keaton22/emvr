'use client'
import { useState, useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import { VRButton, XR } from '@react-three/xr'
import VirtualHeadphones from './VirtualHeadphones'
import VisualControllers from './Sphere'
import MotionControllers from './MotionControllers'
import { defaultSpeedDefinition, SpeedDefinition, SpeedKey, SpeedKeyDefinition } from '~/definitions/stimuli/speed'
import { useParams } from 'next/navigation'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { PresenceChannel } from 'pusher-js'
import PusherClient from 'pusher-js'
import { calculateDuration } from '~/utils/stimuli'
import { useInterval } from 'usehooks-ts'

export default function PassengerHome() {
	// ! How to fix this?
	const { roomId }: any = useParams()
	const [isImmersionStarted, setIsImmersionStarted] = useState(false)
	const [isConnected, setIsConnected] = useState<boolean>(false)
    const [isPaused, setIsPaused] = useState<boolean>(defaultSpeedDefinition.isPaused)
	const maxDuration = 3000
	const [oscillationDuration, setOscillationDuration] = useState<number>(
		calculateDuration(defaultSpeedDefinition.speed, maxDuration)
	)
	const [isLeftOscillation, setIsLeftOscillation] = useState(true)

	// when the page loads, initialize a pusher instance and update the connection
	useEffect(() => {
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		} else {
			// initialize a new pusher client instance with the params updated to the user type PASSENGER
			const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_KEY!, {
				cluster: process.env.NEXT_PUBLIC_CLUSTER!,
				forceTLS: true,
				enabledTransports: ['ws'],
				authEndpoint: `api/pusher/auth`,
				auth: { params: { sender: 'PASSENGER', roomId: roomId, action: 'CONNECT', recipient: 'SERVER' } },
			})

			// subscribe to the presence channel via 'api/pusher/auth'
			const presenceChannel = pusherClient.subscribe('presence-' + roomId) as PresenceChannel
            const passengerChannel = pusherClient.subscribe(roomId)
			// if the authorization succeeds, set the state of connection to true so that the client can view the page and receive messages
			presenceChannel.bind('pusher:subscription_succeeded', () => {
				// open up the room because the connection was authorized
				setIsConnected(true)
				// listen for updates to 'speed' stimuli
				passengerChannel.bind(SpeedKey, function (message: MessageDefinition<SpeedKeyDefinition>) {
					const incomingSpeedOptions = message.payload.data
                    setIsPaused(message.payload.data.isPaused)
					setOscillationDuration(calculateDuration(incomingSpeedOptions.speed, maxDuration))
				})
			})

			// unsubscribe from the presence channel when you leave or disconnect from the page
			return () => {
				pusherClient.unsubscribe('presence-' + roomId)
                pusherClient.unsubscribe(roomId)
			}
		}
	}, [roomId])

	// control the pace of oscillation for all stimuli
	useInterval(
		() => {
			setIsLeftOscillation((previousValue) => !previousValue)
		},
		isImmersionStarted ? oscillationDuration : null
	)

	// if the roomId is invalid, show the equivalent of a 404 page
	if (roomId === undefined) {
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
							roomId={roomId}
                            isPaused={isPaused}
						/>
					) : null}
					<VisualControllers
						position={null}
						isLeftOscillation={isLeftOscillation}
						oscillationDuration={oscillationDuration}
						roomId={roomId}
                        isPaused={isPaused}
					/>
					<MotionControllers
						isLeftOscillation={isLeftOscillation}
						oscillationDuration={oscillationDuration}
						roomId={roomId}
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
