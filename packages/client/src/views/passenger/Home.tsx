import { useState, useRef, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import { VRButton, XR } from '@react-three/xr'
import { Socket } from 'socket.io-client'
import VirtualHeadphones from '~/components/passenger/VirtualHeadphones'
import VisualControllers from '~/components/passenger/VisualControllers'
import MotionControllers from '~/components/passenger/MotionControllers'
import { defaultSpeedDefinition, SpeedDefinition, SpeedKey, SpeedKeyDefinition } from '@definitions/stimuli/speed'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { useParams } from 'react-router-dom'
import { updateConnection, useBackButton } from '~/utils'
import { useInterval } from 'usehooks-ts'
import { calculateDuration } from '~/utils'

interface Props {
	webSocket: Socket | null
}

export default function Home(props: Props) {
	const { webSocket } = props
	const { roomId } = useParams()
	const [isImmersionStarted, setIsImmersionStarted] = useState(false)
	const maxDuration = 3000
	const [oscillationDuration, setOscillationDuration] = useState<number>(
		calculateDuration(defaultSpeedDefinition.speed, maxDuration)
	)
	const [isLeftOscillation, setIsLeftOscillation] = useState(true)

	// when the page loads, send a websocket message to the 'connection' endpoint (with instructions to 'connect' to to the 'roomId')
	useEffect(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			updateConnection(webSocket, roomId, 'PASSENGER', 'SERVER', 'CONNECT')
		}
	}, [roomId])

	// when leaving the page, send a websocket message to the 'connection' endpoint (with instructions to 'disconnect' from the 'roomId')
	useBackButton(() => {
		// if the roomId is not valid
		if (roomId === undefined) {
			console.warn("The 'roomId' in the URL query parameters is missing or is not a valid string")
		}
		// if the roomId is valid
		else {
			updateConnection(webSocket, roomId, 'PASSENGER', 'SERVER', 'DISCONNECT')
		}
	})

	// listen for updates to the 'speed' stimuli
	webSocket?.on(SpeedKey, (message: MessageDefinition<SpeedKeyDefinition>) => {
		const incomingSpeedOptions = message.payload.data
		setOscillationDuration(calculateDuration(incomingSpeedOptions.speed, maxDuration))
	})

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
	}

	return (
		<>
			<VRButton onClick={() => setIsImmersionStarted(true)} />
			<Canvas>
				<XR foveation={0}>
					{isImmersionStarted ? (
						<VirtualHeadphones
							webSocket={webSocket}
							isImmersionStarted={isImmersionStarted}
							isLeftOscillation={isLeftOscillation}
						/>
					) : null}
					<VisualControllers
						webSocket={webSocket}
						isLeftOscillation={isLeftOscillation}
						oscillationDuration={oscillationDuration}
					/>
					<MotionControllers
						webSocket={webSocket}
						isLeftOscillation={isLeftOscillation}
						oscillationDuration={oscillationDuration}
					/>
					<Environment
						background={true}
						files={['left.png', 'right.png', 'top.png', 'bottom.png', 'back.png', 'front.png']}
						path="../../environments/space/"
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
