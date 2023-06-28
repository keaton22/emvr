import { useState, useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import { VRButton, XR } from '@react-three/xr'
import VirtualHeadphones from './VirtualHeadphones'
import VisualControllers from './Sphere'
import MotionControllers from './MotionControllers'
import { defaultSpeedDefinition, SpeedDefinition, SpeedKey, SpeedKeyDefinition } from '~/definitions/stimuli/speed'
import { useBackButton, updateConnection } from '~/utils'
import { useParams } from 'next/navigation'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { pusherClient } from '~/lib/pusher'
import { PresenceChannel } from 'pusher-js'
import { Members } from 'pusher-js'
import { ResponseBody, User } from '~/definitions/newDefs'
import { NextResponse } from 'next/server'

export default function PassengerHome() {
	let isInitialRender = useRef(true)
	// ! How to fix this?
	const { roomId }: any = useParams()
	const [isImmersionStarted, setIsImmersionStarted] = useState(false)
	const [speedOptions, setSpeedOptions] = useState<SpeedDefinition>(defaultSpeedDefinition)
	const [isConnected, setIsConnected] = useState<boolean>(false)

	// create a clientId holder for when the connection is established - the client should already
	let user: User = {
		id: pusherClient.connection.socket_id,
		sender: 'PASSENGER',
	}

	// BUG: clientId is null upon reload
	// FIX: a 'loading state' occurs while the connection is reestablished
	pusherClient.connection.bind('state_change', function (state: any) {
		if (state === 'connected') {
			user.id = pusherClient.connection.socket_id
		} else {
			setIsConnected(false)
		}
	})

	// ! TODO: create a connection message for updateConnection
	// when the page loads, send a pusher message to the 'connection' endpoint (with instructions to 'connect' to to the 'roomId')
	useEffect(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			if (user.id === null) {
				return
			} else {
				updateConnection(roomId, user, 'SERVER', 'CONNECT', (callback: NextResponse<ResponseBody>) => {
					console.log('callback in passenger!', callback.status)
					if (callback.status === 200) {
						// set the state to TRUE so that the Pilot is allowed to send Pusher updates
						setIsConnected(true)

						// subscribe to the room
						const passengerChannel = pusherClient.subscribe('room-' + roomId) as PresenceChannel

						// listen for updates to 'speed' stimuli
						passengerChannel.bind(SpeedKey, function (message: MessageDefinition<SpeedKeyDefinition>) {
							setSpeedOptions(message.payload.data)
						})

						return () => {
							pusherClient.unsubscribe('room-' + roomId)
						}
					} else {
						console.error('Pusher client connection failed status: ' + callback.status)
					}
				})
			}
		}
	}, [roomId, user])

	// when leaving the page, send a pusher message to the 'connection' endpoint (with instructions to 'disconnect' from the 'roomId')
	useBackButton(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			updateConnection(roomId, user, 'SERVER', 'DISCONNECT', (callback: NextResponse<ResponseBody>) => {
				if (callback.status === 200) {
					setIsConnected(false)
				} else {
					console.error('Pusher client disconnection failed status: ' + callback.status)
				}
			})
		}
	})

	// ! A temporary solution to the disconnect problem
	// window.onbeforeunload = () => {
	// 	updateConnection(roomId, user, 'SERVER', 'DISCONNECT', (callback: NextResponse<ResponseBody>) => {
	// 		console.log('callback', callback)
	// 		if (callback.status === 200) {
	// 			setIsConnected(false)
	// 		} else {
	// 			console.error('error', callback.status)
	// 		}
	// 	})
	// }

	// window.onunload = () => {
	// 	updateConnection(roomId, user, 'SERVER', 'DISCONNECT', (callback: NextResponse<ResponseBody>) => {
	// 		console.log('callback', callback)
	// 		if (callback.status === 200) {
	// 			setIsConnected(false)
	// 		} else {
	// 			console.error('error', callback.status)
	// 		}
	// 	})
	// }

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
							speed={speedOptions.speed}
							roomId={roomId}
						/>
					) : null}
					<VisualControllers
						position={null}
						speed={speedOptions.speed}
						isInitialRender={isInitialRender}
						roomId={roomId}
					/>
					<MotionControllers
						speed={speedOptions.speed}
						roomId={roomId}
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