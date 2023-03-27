import { useEffect, useRef, useState, useCallback, useImperativeHandle } from 'react'
import { Socket } from 'socket.io-client'
import { VisualDefinition, VisualDefinitionKey, defaultVisualDefinition } from '@definitions/stimuli/visual'
import { defaultSpeedDefinition } from '@definitions/stimuli/speed'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { useSpring, animated, useSpringRef, SpringValue, config } from '@react-spring/three'
import { addEffect, useThree } from '@react-three/fiber'
import { Vector3, Color } from 'three'

import Sphere from '~/components/passenger/VisualControllers/sphere'
import { PositionPoint } from '@react-three/drei'

interface Props {
	webSocket: Socket | null
	position: SpringValue<THREE.Vector3> | null
	speedState: number
}

export default function VisualControllers(props: Props) {
	let isInitialRender = useRef(true)
	// tension config starts at 150
	let defaultSpeed = Math.round(props.speedState * 100 + 145)
	const el = useRef<THREE.Mesh>(null!)

	const [active, setActive] = useState(false)
	const [visualOptions, setVisualOptions] = useState<VisualDefinition | null>(null)
	const [selectedVisualColor, setSelectedVisualColor] = useState<number | string>(defaultVisualDefinition.color)
	const [selectedSpeed, setSelectedSpeed] = useState<number>(defaultSpeed)
	const [vector3] = useState(() => new Vector3())

	function makeVector3(x: number, y: number, z: number): Vector3 {
		return [x, y, z] as any as Vector3
	}
	const [spring, api] = useSpring(
		() => ({
			loop: {
				reverse: true,
			},
			from: {
				position: makeVector3(-8, 0, -15),
			},
			to: {
				position: makeVector3(8, 0, -15),
			},
			config: {
				precision: 0.0001,
				mass: 1,
				friction: 30,
			},
		}),
		[]
	)

	function handleVisualToggle() {
		if (visualOptions?.isEnabled) {
			setSelectedVisualColor(Number('0x' + visualOptions.color))
			setActive(true)
			api.start()
		} else {
			setActive(false)
		}
	}

	props.webSocket?.on(VisualDefinitionKey, (message: MessageDefinition) => {
		setVisualOptions(message.payload as VisualDefinition)
	})

	useEffect(() => {
		if (!isInitialRender.current) {
			if (visualOptions !== null) {
				handleVisualToggle()
			} else {
				console.error("visualOptions variable is null and shouldn't be!")
			}
		} else {
			isInitialRender.current = false
		}
	}, [visualOptions])

	// https://react-spring-example.web.app/en/tension-comparison
	// handle Visual Speed Change
	useEffect(() => {
		if (props.speedState !== null) {
			setSelectedSpeed(Number(defaultSpeed) * 1.25)
			api.start({
				config: {
					tension: selectedSpeed ? selectedSpeed : defaultSpeed,
				},
			})
		}
	}, [props.speedState])

	return active ? (
		<Sphere
			position={spring.position}
			selectedVisualColor={selectedVisualColor}
		/>
	) : null
}
