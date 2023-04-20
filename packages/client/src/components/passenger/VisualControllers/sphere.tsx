import { animated, SpringValue, SpringConfig, SpringRef } from '@react-spring/three'
import { Vector3 } from 'three'

interface Props {
	position: SpringValue<THREE.Vector3> | null
	color: string | number
	isPaused: boolean
}

export default function Sphere(props: Props) {
	const { isPaused, position, color } = props

    return (
		<animated.mesh
			castShadow
			position={position as any as Vector3}
			scale={isPaused ? 0.000001 : 1}
		>
			<sphereGeometry
				attach="geometry"
				args={[1, 16, 16]}
			/>

			<meshStandardMaterial
				attach="material"
				color={color}
				roughness={0.7}
				metalness={0.7}
			/>
		</animated.mesh>
	)
}
