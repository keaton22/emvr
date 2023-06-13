import { useState, useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import { VRButton, XR } from '@react-three/xr'
import VirtualHeadphones from './components/VirtualHeadphones'
import VisualControllers from './components/VisualControllers'
import MotionControllers from './components/MotionControllers'
import { defaultSpeedDefinition, SpeedDefinition, SpeedKey, SpeedKeyDefinition } from '~/definitions/stimuli/speed'
import { useBackButton, updateConnection } from '~/utils'
import { useParams } from 'next/navigation'
import { ConnectionKey, ConnectionKeyDefinition } from '~/definitions/connection/_connection'
import { ConnectionVerbDefinition, MessageDefinition, SenderNounDefinition } from '~/definitions/webSocketsApi/message'
import { pusherClient } from '~/lib/pusher'

const connectionURL = 'http://localhost:3000/api/pusher/connection'

async function connectionHandler(
	roomId: string,
	sender: SenderNounDefinition,
	recipient: SenderNounDefinition,
	action: ConnectionVerbDefinition
) {
	const outgoingMessage: MessageDefinition<ConnectionKeyDefinition> = {
		sender: sender,
		recipient: recipient,
		action: action,
		payload: {
			roomId: roomId,
		},
	}
	try {
		const response = await fetch(connectionURL, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(outgoingMessage),
		})
		const responseData: any = await response.json()
		console.log('response data', responseData)
		return responseData
	} catch {
		console.error('Error in POST request to update connection')
	}
}

export default function PassengerHome() {
	let isInitialRender = useRef(true)
	const { roomId } = useParams()
	const [isImmersionStarted, setIsImmersionStarted] = useState(false)
	const [speedOptions, setSpeedOptions] = useState<SpeedDefinition>(defaultSpeedDefinition)

	// when the page loads, send a websocket message to the 'connection' endpoint (with instructions to 'connect' to to the 'roomId')
	useEffect(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			// updateConnection(props.webSocket, roomId, 'PASSENGER', 'SERVER', 'CONNECT')
			connectionHandler(roomId, 'PASSENGER', 'SERVER', 'CONNECT')
		}
	}, [roomId])

	// // when leaving the page, send a websocket message to the 'connection' endpoint (with instructions to 'disconnect' from the 'roomId')
	// useBackButton(() => {
	// 	// if the roomId is not valid
	// 	if (roomId === undefined) {
	// 		console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
	// 	}
	// 	// if the roomId is valid
	// 	else {
	// 		updateConnection(props.webSocket, roomId, 'PASSENGER', 'SERVER', 'DISCONNECT')
	// 	}
	// })

	// subscribe listen for updates to the 'speed' stimuli
	useEffect(() => {
	    if (roomId !== undefined) {
			const passengerChannel = pusherClient.subscribe(roomId)

            // listen for updates to 'speed' stimuli
            passengerChannel.bind(SpeedKey, function (message: MessageDefinition<SpeedKeyDefinition>) {
                setSpeedOptions(message.payload.data)
            })
			// to prevent duplicate connections
			return () => {
				pusherClient.unsubscribe(roomId)
                pusherClient.unsubscribe(SpeedKey)
			}
		} else {
			console.error('roomId is undefined')
		}
	}, [])

	// if the roomId is invalid, show the equivalent of a 404 page
	if (roomId === undefined) {
		return <span>Invalid Room</span>
	}

	return (
		<>
			<h1>hello</h1>
			<Canvas>
				<XR>
					<MotionControllers
						speed={speedOptions.speed}
						roomId={roomId}
					/>
					<VisualControllers
						position={null}
						speed={speedOptions.speed}
						isInitialRender={isInitialRender}
                        roomId={roomId}
					/>
				</XR>
			</Canvas>
		</>

		// <>
		// 	<VRButton onClick={() => setIsImmersionStarted(true)} />
		// 	<Canvas>
		// 		<XR foveation={0}>
		// 			{isImmersionStarted ? (
		// 				<VirtualHeadphones
		// 					isImmersionStarted={isImmersionStarted}
		// 					speed={speedOptions.speed}
		// 				/>
		// 			) : null}
		// 			<VisualControllers
		// 				position={null}
		// 				speed={speedOptions.speed}
		// 				isInitialRender={isInitialRender}
		// 			/>
		// 			<MotionControllers
		// 				speed={speedOptions.speed}
		// 			/>
		// 			<Environment
		// 				background={true}
		// 				files={['left.png', 'right.png', 'top.png', 'bottom.png', 'back.png', 'front.png']}
		// 				path="../../environments/space/"
		// 			/>
		// 			{/* <Button /> */}
		// 			{/* mip mapping issue with stars? */}
		// 			<Stars
		// 				radius={0}
		// 				count={2000}
		// 				factor={0}
		// 				speed={0}
		// 				fade={false}
		// 			/>
		// 			<pointLight position={[15, 15, 15]} />
		// 			<ambientLight />
		// 		</XR>
		// 	</Canvas>
		// </>
	)
}
