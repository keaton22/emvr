import React from 'react'
import { Environment } from '@react-three/drei'
import { FloorModel } from '../../../../../../public/models/forest/FloorModel'
import { Vector3 } from 'three'

export default function Forest() {
	return (
		<>
			<Environment
				background={true}
				files={[
					'forest-px.jpg',
					'forest-nx.jpg',
					'forest-py.jpg',
					'forest-ny.jpg',
					'forest-pz.jpg',
					'forest-nz.jpg',
				]}
				path="/environments/"
			/>
			<FloorModel />
			<pointLight position={new Vector3(15, 15, 15)} />
			<ambientLight />
		</>
	)
}
