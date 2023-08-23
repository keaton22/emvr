import React from 'react'
import { Environment } from '@react-three/drei'
import { FloorModel } from '../../../../../../public/models/mountains/FloorModel'
import { Vector3 } from 'three'

export function Mountains() {
	return (
		<>
			<Environment
				background={true}
				files={['px.jpg', 'nx.jpg', 'py.jpg', 'ny.jpg', 'pz.jpg', 'nz.jpg']}
				path="/environments/mountains/"
			/>
			<FloorModel />
			<pointLight position={new Vector3(15, 15, 15)} />
			<ambientLight />
		</>
	)
}
