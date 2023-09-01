import { Environment } from '@react-three/drei'
import { Vector3 } from 'three'
import PlanksFloorModel from '~/models/floors/plankFloorModel'
import { makeEnvironmentTextureFiles } from '~/utils'

export default function Mountains() {
	return (
		<>
			<Environment
				background={true}
				files={makeEnvironmentTextureFiles('mountains', 'webp')}
				path="/environments"
			/>
			<PlanksFloorModel />
			<pointLight position={new Vector3(15, 15, 15)} />
			<ambientLight />
		</>
	)
}
