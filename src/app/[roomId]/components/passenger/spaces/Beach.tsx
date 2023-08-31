import React from 'react'
import { Environment } from '@react-three/drei'
import { FloorModel } from '../../../../../../public/models/beach/FloorModel'
import { Vector3 } from 'three'

export default function Beach() {
	return (
		<>
			<Environment
				background={true}
				files={['beach-px.jpg', 'beach-nx.jpg', 'beach-py.jpg', 'beach-ny.jpg', 'beach-pz.jpg', 'beach-nz.jpg']}
				path={'/environments/'}
			/>
			<FloorModel />
			<pointLight position={new Vector3(15, 15, 15)} />
			<ambientLight />
		</>
	)
}
