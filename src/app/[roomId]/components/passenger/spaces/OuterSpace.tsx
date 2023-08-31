import React from 'react'
import { Environment } from '@react-three/drei'
import { FloorModel } from '../../../../../../public/models/outerSpace/FloorModel'
import { Vector3 } from 'three'

export default function OuterSpace() {
	return (
		<>
			<Environment
				background={true}
				files={[
					'outerSpace-px.jpg',
					'outerSpace-nx.jpg',
					'outerSpace-py.jpg',
					'outerSpace-ny.jpg',
					'outerSpace-pz.jpg',
					'outerSpace-nz.jpg',
				]}
				path="/environments/"
			/>
			<FloorModel />
			<pointLight position={new Vector3(15, 15, 15)} />
			<ambientLight />
		</>
	)
}
