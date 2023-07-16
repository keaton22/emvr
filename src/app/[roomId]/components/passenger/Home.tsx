'use client'
import { useState, useRef, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Canvas } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import { VRButton, XR } from '@react-three/xr'
import VirtualHeadphones from './VirtualHeadphones'
import VisualControllers from './Sphere'
import MotionControllers from './MotionControllers'
import { defaultSpeedDefinition, SpeedDefinition, SpeedKey, SpeedKeyDefinition } from '~/definitions/stimuli/speed'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import PusherClient, { PresenceChannel } from 'pusher-js'

export default function PassengerHome() {
	const isInitialRender = useRef(true)
	const params = useParams() as Record<string, string>
	const [isImmersionStarted, setIsImmersionStarted] = useState(false)
	const [speedOptions, setSpeedOptions] = useState<SpeedDefinition>(defaultSpeedDefinition)
	const [isConnected, setIsConnected] = useState<boolean>(false)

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
				setSpeedOptions(message.payload.data)
			})
		})

		presenceChannel.bind('pusher:subscription_error', () => {
			console.log('subscription error!!')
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
							speed={speedOptions.speed}
							roomId={params.roomId}
						/>
					) : null}
					<VisualControllers
						position={null}
						speed={speedOptions.speed}
						isInitialRender={isInitialRender}
						roomId={params.roomId}
					/>
					<MotionControllers
						speed={speedOptions.speed}
						roomId={params.roomId}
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
