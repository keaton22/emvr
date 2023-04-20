import { useEffect, useState, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import { VRButton, XR } from '@react-three/xr'
import { Socket } from 'socket.io-client'
import MotionControllers from '~/components/passenger/MotionControllers'
import VirtualHeadphones from '~/components/passenger/VirtualHeadphones'
import { defaultSpeedDefinition, SpeedDefinition, SpeedDefinitionKey } from '@definitions/stimuli/speed'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import VisualControllers from '~/components/passenger/VisualControllers'

interface Props {
	webSocket: Socket | null
}

export default function Home(props: Props) {
	let isInitialRender = useRef(true)

	const [isImmersionStarted, setIsImmersionStarted] = useState(false)
	const [speed, setSpeed] = useState<number>(defaultSpeedDefinition.speed)
	const [speedOptions, setSpeedOptions] = useState<SpeedDefinition | null>(null)

	props.webSocket?.on(SpeedDefinitionKey, (message: MessageDefinition) => {
		setSpeedOptions(message.payload as SpeedDefinition)
	})

	useEffect(() => {
		if (!isInitialRender.current) {
			if (speedOptions !== null) {
				setSpeed(speedOptions.speed)
			} else {
				console.error('speed options variable is null')
			}
		} else {
			isInitialRender.current = false
		}
	}, [speedOptions])

	useEffect(() => {
		console.log('audio loaded!')
	}, [isImmersionStarted])

	return (
		<>
			<VRButton onClick={() => setIsImmersionStarted(true)} />
			<Canvas>
				<XR foveation={0}>
					<Environment
						background={true}
						files={['left.png', 'right.png', 'top.png', 'bottom.png', 'back.png', 'front.png']}
						path="./assets/environments/space/"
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

					{isImmersionStarted && (
						<VirtualHeadphones
							webSocket={props.webSocket}
							isImmersionStarted={isImmersionStarted}
						/>
					)}
					<VisualControllers
						webSocket={props.webSocket}
						position={null}
						speed={speed}
						isInitialRender={isInitialRender}
					/>
					<MotionControllers
						webSocket={props.webSocket}
						speed={speed}
					/>
					<pointLight position={[15, 15, 15]} />
					<ambientLight />
				</XR>
			</Canvas>
		</>
	)
}
