import { useState, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import { VRButton, XR } from '@react-three/xr'
import { Socket } from 'socket.io-client'
import VirtualHeadphones from '~/components/passenger/VirtualHeadphones'
import VisualControllers from '~/components/passenger/VisualControllers'
import MotionControllers from '~/components/passenger/MotionControllers'
import { defaultSpeedDefinition, SpeedDefinition, SpeedDefinitionKey } from '@definitions/stimuli/speed'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { PointLight } from 'three'
import { joinEvent, RoomDefinition } from '@definitions/rooms/room'
import { useParams } from 'react-router-dom'
import { useTimeout } from 'usehooks-ts'

interface Props {
	webSocket: Socket | null
}

export default function Home(props: Props) {
	let isInitialRender = useRef(true)
	const { id } = useParams()
	const [isImmersionStarted, setIsImmersionStarted] = useState(false)
	const [speedOptions, setSpeedOptions] = useState<SpeedDefinition>(defaultSpeedDefinition)

	props.webSocket?.on(SpeedDefinitionKey, (message: MessageDefinition) => {
		setSpeedOptions(message.payload as SpeedDefinition)
	})

	useTimeout(() => {
		props.webSocket?.emit(joinEvent, 'PASSENGER', id, (cb: RoomDefinition) => {
			console.log(cb)
		})
	}, 500)

	return (
		<>
			<VRButton onClick={() => setIsImmersionStarted(true)} />
			<Canvas>
				<XR foveation={0}>
					{isImmersionStarted ? (
						<VirtualHeadphones
							webSocket={props.webSocket}
							isImmersionStarted={isImmersionStarted}
							speed={speedOptions.speed}
						/>
					) : null}
					<VisualControllers
						webSocket={props.webSocket}
						position={null}
						speed={speedOptions.speed}
						isInitialRender={isInitialRender}
					/>
					<MotionControllers
						webSocket={props.webSocket}
						speed={speedOptions.speed}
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
