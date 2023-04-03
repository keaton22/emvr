import { animated, SpringValue, SpringConfig, SpringRef } from '@react-spring/three'
import { Vector3 } from 'three'

interface Props {
	ref: React.MutableRefObject<THREE.Mesh>
	position: SpringValue<THREE.Vector3> | null
    selectedVisualColor: string | number 
	config?: SpringConfig
}

export default function Sphere(props: Props) {
	return (
		<animated.mesh
			castShadow
			position={props.position as any as Vector3}
		>
			<sphereGeometry attach="geometry" />
			<meshStandardMaterial
				attach="material"
				color={props.selectedVisualColor}
				roughness={0.7}
				metalness={0.7}
			/>
		</animated.mesh>
	)
}
