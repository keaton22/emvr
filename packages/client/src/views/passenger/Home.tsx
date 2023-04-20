import { useEffect, useState, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import { VRButton, XR } from '@react-three/xr'
import { Socket } from 'socket.io-client'
import MotionControllers from '~/components/passenger/MotionControllers'
import VisualControllers from '~/components/passenger/VisualControllers'
import { defaultSpeedDefinition, SpeedDefinition, SpeedDefinitionKey } from '@definitions/stimuli/speed'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { PointLight } from 'three'

interface Props {
	webSocket: Socket | null
    room: number | null
}

export default function Home(props: Props) {
    const { webSocket, room } = props

	let isInitialRender = useRef(true)

	const [speed, setSpeed] = useState<number>(defaultSpeedDefinition.speed)
	const [speedOptions, setSpeedOptions] = useState<SpeedDefinition | null>(null)

	webSocket?.on(SpeedDefinitionKey, (message: MessageDefinition) => {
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

	return (
		<>
			<VRButton />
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
					<pointLight position={[15, 15, 15]}/>
					<MotionControllers webSocket={webSocket} speed={speed}/>
					<VisualControllers webSocket={webSocket} position={null} speed={speed} isInitialRender={isInitialRender}/>
					<ambientLight />
				</XR>
			</Canvas>
		</>
	)
}
