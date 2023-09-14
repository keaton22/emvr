import { Vector3 } from 'three'
import { useThree } from '@react-three/fiber'

export default function PreviewCamera() {
	const { camera } = useThree()

	// Position and point VR Preview Camera
	camera.position.set(0, 2, 0)
	camera.lookAt(new Vector3(0, 1.85, -1))

	return null
}
