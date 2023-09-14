import { Environment } from '@react-three/drei'
import { Vector3 } from 'three'
import SlateFloorModel from '~/models/floors/slateFloorModel'
import { makeEnvironmentTextureFiles } from '~/utils'

export default function OuterSpace() {
	return (
		<>
			<Environment
				background={true}
				files={makeEnvironmentTextureFiles('outerSpace', 'webp')}
				path="/environments"
			/>
			<SlateFloorModel />
			<pointLight position={new Vector3(15, 15, 15)} />
			<ambientLight />
		</>
	)
}
