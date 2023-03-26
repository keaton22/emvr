import { useEffect, useRef, useState, useCallback, useImperativeHandle } from 'react'
import { Socket } from 'socket.io-client'
import { VisualDefinition, VisualDefinitionKey } from '@definitions/stimuli/visual'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { useSpring, animated, useSpringRef, SpringValue } from '@react-spring/three'
import { addEffect, useThree } from '@react-three/fiber'
import { Vector3, Color } from 'three'

import Sphere from '~/components/passenger/VisualControllers/sphere'
import { PositionPoint } from '@react-three/drei'

interface Props {
	webSocket: Socket | null
	position: SpringValue<THREE.Vector3> | null
	speedState: number
}

interface ColorOptionsArrayDefinition extends VisualDefinition {
	colorOptions: ColorOptionsDefinition
}

type ColorOptionsDefinition = 0xff0000 | 0x00ff00 | 0x0000ff

let t = 0

// UPDATE SPEED BASED ON CONFIGURATION FOR DENSITY

export default function VisualControllers(props: Props) {
	let isInitialRender = useRef(true)
	const el = useRef<THREE.Mesh>(null!)

	const [active, setActive] = useState(false)
	const [visualOptions, setVisualOptions] = useState<VisualDefinition | null>(null)
	const [selectedVisualColor, setSelectedVisualColor] = useState<Color | string>('FF00000')
	const [selectedVisualSpeed, setSelectedVisualSpeed] = useState<number>(0.05)
	const [vector3] = useState(() => new Vector3())

	function makeVector3(x: number, y: number, z: number): Vector3 {
		return [x, y, z] as any as Vector3
	}
	const spring = useSpring({
		loop: {
			reverse: true,
		},
		from: {
			position: makeVector3(-8, 0, 0),
		},
		to: {
			position: makeVector3(8, 0, 0),
		},
		//     onChange: ({ value }) => {
		//       vector3.set(value.position[0], value.position[1], value.position[2]);
		//     },
	})

	props.webSocket?.on(VisualDefinitionKey, (message: MessageDefinition) => {
		setVisualOptions(message.payload as VisualDefinition)
	})

	useEffect(() => {
		if (!isInitialRender.current) {
			if (visualOptions !== null) {
				setSelectedVisualColor(visualOptions.color)
				setSelectedVisualSpeed((visualOptions.speed as number) * 0.01)
			} else {
				console.error("visualOptions variable is null and shouldn't be!")
			}
		} else {
			isInitialRender.current = false
		}
	}, [visualOptions])


	// const loopActive = useCallback(() => {
	// 	setActive((s) => !s)
	// 	setTimeout(loopActive, 1000)
	// }, [])

	// useEffect(() => {
	// 	loopActive()
	// 	// add debug addEffect to make sure frame is running
	// 	addEffect((e) => {
	// 		if (!el.current) return

	// 		el.current.position.x = Math.sin(t++ * selectedVisualSpeed)
	// 		//   const x = scale
	// 		// api.start({
	// 		// 	x: scale,
	// 		// })
	// 	})
	// }, [loopActive, selectedVisualSpeed])


	return <Sphere position={spring.position} selectedVisualColor={selectedVisualColor} selectedVisualSpeed={selectedVisualSpeed}/>
}
