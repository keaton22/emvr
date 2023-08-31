import { Environment } from '@react-three/drei'
import { FloorModel } from '../../../../../../public/models/beach/FloorModel'
import { Vector3 } from 'three'
import { makeEnvironmentTextureFiles } from '~/utils'

export default function Beach() {
	return (
		<>
			<Environment
				background={true}
				files={makeEnvironmentTextureFiles('beach', 'jpg')}
				path="/environments"
			/>
			<FloorModel />
			<pointLight position={new Vector3(15, 15, 15)} />
			<ambientLight />
		</>
	)
}
