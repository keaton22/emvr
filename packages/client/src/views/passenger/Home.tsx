import { Canvas } from '@react-three/fiber'
import { Environment, Stars } from '@react-three/drei'
import { VRButton, XR } from '@react-three/xr'
import MotionControllers from '~/components/passenger/MotionControllers'
import { Socket } from 'socket.io-client'

interface Props {
	webSocket: Socket | null
}

export default function Home(props: Props) {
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
					<ambientLight />
				</XR>
			</Canvas>
		</>
	)
}
