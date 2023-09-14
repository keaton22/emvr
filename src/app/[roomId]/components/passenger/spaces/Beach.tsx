import { Environment } from '@react-three/drei'
import { Vector3 } from 'three'
import PavementFloorModel from '~/models/floors/pavementFloorModel'
import { makeEnvironmentTextureFiles } from '~/utils'

export default function Beach() {
	return (
		<>
			<Environment
				background={true}
				files={makeEnvironmentTextureFiles('beach', 'webp')}
				path="/environments"
			/>
			<PavementFloorModel />
			<pointLight position={new Vector3(15, 15, 15)} />
			<ambientLight />
		</>
	)
}
