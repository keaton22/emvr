import React from 'react'
import { Environment } from '@react-three/drei'
import { FloorModel } from '../../../../../../public/models/mountains/FloorModel'
import { Vector3 } from 'three'

export default function Mountains() {
	return (
		<>
			<Environment
				background={true}
				files={[
					'mountains-px.jpg',
					'mountains-nx.jpg',
					'mountains-py.jpg',
					'mountains-ny.jpg',
					'mountains-pz.jpg',
					'mountains-nz.jpg',
				]}
				path="/environments/"
			/>
			<FloorModel />
			<pointLight position={new Vector3(15, 15, 15)} />
			<ambientLight />
		</>
	)
}
