import { Canvas } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import { VRButton, XR } from '@react-three/xr'
import MotionControllers from '~/components/passenger/MotionControllers'
import VisualControllers from '~/components/passenger/VisualControllers'
import { Socket } from 'socket.io-client'

import getSpeed from '~/components/passenger/SpeedController'
import { useEffect, useState } from 'react'

interface Props {
	webSocket: Socket | null
}

export default function Home(props: Props) {
	// speed as a top level component passed as props
	let speed = getSpeed(props)
	const [speedState, setSpeedState] = useState<number | null>(null)

	useEffect(() => {
		setSpeedState(speed)
	}, [speed])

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
					<MotionControllers webSocket={props.webSocket} />
					<VisualControllers
						webSocket={props.webSocket}
						position={null}
						speedState={speedState}
					/>
					<ambientLight />
				</XR>
			</Canvas>
		</>
	)
}
