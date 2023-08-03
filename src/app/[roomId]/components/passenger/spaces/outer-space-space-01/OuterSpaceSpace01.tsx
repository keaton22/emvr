import React from 'react'
import { Environment, Stars } from '@react-three/drei'
import { SpaceRoomFloor } from './SpaceRoomFloor'

// 3D asset positioning
const pointLightPosition: [number, number, number] = [15, 15, 15]
const floorPosition: [number, number, number] = [0, 0, 0]

export function OuterSpaceSpace01(): JSX.Element {
	return (
		<>
			<Environment
				background={true}
				files={['px.jpg', 'nx.jpg', 'py.jpg', 'ny.jpg', 'pz.jpg', 'nz.jpg']}
				path="/environments/space/"
			/>
			{/* <Button /> */}
			{/* mip mapping issue with stars? */}
			<SpaceRoomFloor position={floorPosition} />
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
