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
import { MessageDefinition } from '~/definitions/webSocketsApi/message'
import { pusherClient } from '~/lib/pusher'
import { ConnectionKey } from '~/definitions/connection/_connection'

export default function PassengerHome() {
	let isInitialRender = useRef(true)
	const { roomId } = useParams()
	const [isImmersionStarted, setIsImmersionStarted] = useState(false)
	const [speedOptions, setSpeedOptions] = useState<SpeedDefinition>(defaultSpeedDefinition)
	const [isConnected, setIsConnected] = useState<boolean>(false)

	// when the page loads, send a pusher message to the 'connection' endpoint (with instructions to 'connect' to to the 'roomId')
	useEffect(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			updateConnection(roomId, 'PASSENGER', 'SERVER', 'CONNECT')
		}
	}, [roomId])

	// when leaving the page, send a pusher message to the 'connection' endpoint (with instructions to 'disconnect' from the 'roomId')
	useBackButton(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			updateConnection(roomId, 'PASSENGER', 'SERVER', 'DISCONNECT')
			pusherClient.unsubscribe(roomId)
			pusherClient.unsubscribe(SpeedKey)
		}
	})

    	// create a CONNECTION event listener
	useEffect(() => {
		if (roomId !== undefined) {
			const connectionChannel = pusherClient.subscribe(ConnectionKey)

			// listen for a trigger from the server to connect to the room
			connectionChannel.bind('CONNECT', function (incomingMessage: any) {
				// if the incoming message roomId equals the roomId of the params
				if (incomingMessage.roomId === roomId) {
					setIsConnected(true)
				} else {
					console.error('The attempted connection to the room and the URL parameters do not match')
				}
			})

			// listen for a trigger from the server to disconnect from the room
			connectionChannel.bind('DISCONNECT', function (incomingMessage: any) {
				// once the call is made to connect, set the state of connection to FALSE
				if (incomingMessage.roomId === roomId) {
					setIsConnected(false)
                    // unsubscribe from the room
                    pusherClient.unsubscribe(roomId)
				} else {
					console.error('The attempted connection to the room and the URL parameters do not match')
				}
			})

            return () => {
                pusherClient.unsubscribe(ConnectionKey)
                pusherClient.unbind_all()
            }
		}
	}, [])


	// subscribe listen for updates to the 'speed' stimuli
	useEffect(() => {
		if (roomId !== undefined) {
            // if the client's connection is approved
            if (isConnected) {
                // subscribe to the room
                const passengerChannel = pusherClient.subscribe(roomId)
    
                // listen for updates to 'speed' stimuli
                passengerChannel.bind(SpeedKey, function (message: MessageDefinition<SpeedKeyDefinition>) {
                    setSpeedOptions(message.payload.data)
                })
                // to prevent duplicate connections & a second way to unsubscribe the client from the channel upon leaving the page
                return () => {
                    pusherClient.unsubscribe(roomId)
                    pusherClient.unsubscribe(SpeedKey)
                    pusherClient.unbind_all()
                }
            }
            // else do nothing
		} else {
			console.error('roomId is undefined')
		}
	}, [isConnected])

	// if the roomId is invalid, show the equivalent of a 404 page
	if (roomId === undefined) {
		return <span>Invalid Room</span>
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
