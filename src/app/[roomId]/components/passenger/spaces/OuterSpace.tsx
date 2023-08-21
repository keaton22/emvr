import React from 'react'
import { Environment, Stars } from '@react-three/drei'
import { FloorModel } from '../../../../../../public/models/outerSpace/FloorModel'

// 3D asset positioning
const pointLightPosition: [number, number, number] = [15, 15, 15]
const floorPosition: [number, number, number] = [0, 0, 0]

export function OuterSpace() {
	return (
		<>
			<Environment
				background={true}
				files={['px.jpg', 'nx.jpg', 'py.jpg', 'ny.jpg', 'pz.jpg', 'nz.jpg']}
				path="/environments/outerSpace/"
			/>
			{/* <Button /> */}
			{/* mip mapping issue with stars? */}
			<FloorModel position={floorPosition} />
			<Stars
				radius={0}
				count={2000}
				factor={0}
				speed={0}
				fade={false}
			/>
			<pointLight position={pointLightPosition} />
			<ambientLight />
		</>
	)
}
