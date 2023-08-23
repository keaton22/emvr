import React from 'react'
import { Environment, Stars } from '@react-three/drei'
import { FloorModel } from '../../../../../../public/models/beach/FloorModel'
import { Vector3 } from 'three'

export function Beach() {
	return (
		<>
			<Environment
				background={true}
				files={['px.jpg', 'nx.jpg', 'py.jpg', 'ny.jpg', 'pz.jpg', 'nz.jpg']}
				path="/environments/beach/"
			/>
			<FloorModel />
			<pointLight position={new Vector3(15, 15, 15)} />
			<ambientLight />
		</>
	)
}
