import { useEffect, useRef, useState } from 'react'
import { Socket } from 'socket.io-client'
import { VisualDefinition, VisualDefinitionKey, defaultVisualDefinition } from '@definitions/stimuli/visual'
import { defaultSpeedDefinition } from '@definitions/stimuli/speed'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { useSpring, SpringValue, easings, config, useChain, useSpringRef } from '@react-spring/three'
import { Vector3 } from 'three'
import Sphere from '~/components/passenger/VisualControllers/sphere'

interface Props {
	webSocket: Socket | null
	position: SpringValue<THREE.Vector3> | null
	speedState: number
}

export default function VisualControllers(props: Props) {
	let isInitialRender = useRef(true)
	const el = useRef<THREE.Mesh>(null!)

	let currentSpeed = props.speedState
	const visualMaxDuration = 2000

	const [active, setActive] = useState(false)
	const [visualOptions, setVisualOptions] = useState<VisualDefinition | null>(null)
	const [selectedVisualColor, setSelectedVisualColor] = useState<number | string>(defaultVisualDefinition.color)
	const [selectedSpeed, setSelectedSpeed] = useState<number>(1000)
	const [vector3] = useState(() => new Vector3())

	function makeVector3(x: number, y: number, z: number): Vector3 {
		return [x, y, z] as any as Vector3
	}

	const springApi = useSpringRef()
	const [spring] = useSpring(
		() => ({
			ref: springApi,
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
			},
		}),
		[]
	)

	function handleVisualToggle() {
		if (visualOptions?.isEnabled) {
			setSelectedVisualColor(Number('0x' + visualOptions.color))
			setActive(true)
			springApi.start()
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

	function calculateDuration(speed: number) {
		const speedReciprocal = 1 / speed
		const speedInverse = speedReciprocal / 10
		return speedInverse * visualMaxDuration
	}

	useEffect(() => {
		if (props.speedState !== null) {
			let inverseNumber = calculateDuration(currentSpeed)
			setSelectedSpeed(Number(inverseNumber))
			springApi.start({
				config: {
					duration: selectedSpeed ? selectedSpeed : inverseNumber,
				},
			})
		}
	}, [props.speedState])

	return active ? (
		<Sphere
			ref={el}
			position={spring.position}
			selectedVisualColor={selectedVisualColor}
		/>
	) : null
}
