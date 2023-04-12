import { useEffect, useRef, useState } from 'react'
import { Socket } from 'socket.io-client'
import { VisualDefinition, VisualDefinitionKey, defaultVisualDefinition } from '@definitions/stimuli/visual'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { useSpring, SpringValue, useSpringRef } from '@react-spring/three'
import { Vector3 } from 'three'
import Sphere from '~/components/passenger/VisualControllers/sphere'
import { appendFile } from 'fs/promises'

interface Props {
	webSocket: Socket | null
	position: SpringValue<THREE.Vector3> | null
	speed: number
}

export default function VisualControllers(props: Props) {
	let isInitialRender = useRef(true)
	const [active, setActive] = useState(false)
	const [isPaused, setIsPaused] = useState(false)
	const [visualOptions, setVisualOptions] = useState<VisualDefinition | null>(null)
	const [color, setcolor] = useState<number | string>(defaultVisualDefinition.color)
	const [vector3] = useState(() => new Vector3())

	const visualMaxDuration = 2000
	const middlePosition = makeVector3(0, 0, -30)
	const leftPosition = makeVector3(-8, 0, -30)
	const rightPosition = makeVector3(8, 0, -30)

	function makeVector3(x: number, y: number, z: number): Vector3 {
		return [x, y, z] as any as Vector3
	}

	const springApi = useSpringRef()
	const [spring] = useSpring(
		() => ({
			ref: springApi,
			position: middlePosition,
			to: [{ position: rightPosition }, { position: leftPosition }],
			onChange: ({ value }) => {
				vector3.set(value.position[0], value.position[1], value.position[2])
				handleLeftRight(value)
			},
			loop: {
				reverse: true,
			},
			config: {
				precision: 0.001,
			},
		}),
		[]
	)

	springApi.start()

	function handleLeftRight(value: any) {
		let currentPosition = value.position[0]
		switch (currentPosition) {
			case 8:
				console.log('right side hit')
			case -8:
				console.log('left side hit')
			default:
				null
		}
	}

	function handleVisualToggle() {
		if (visualOptions?.isEnabled) {
			setActive(true)
			setcolor(Number('0x' + visualOptions.color))
			setIsPaused(false)
		} else {
			setIsPaused(true)
		}
	}

	function calculateDuration(speed: number) {
		const speedReciprocal = 1 / (speed + 0.01)
		const speedInverse = speedReciprocal / 10
		return speedInverse * visualMaxDuration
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

	useEffect(() => {
		if (props.speed !== null) {
			let inverseSpeed = calculateDuration(props.speed)
			springApi.start({
				config: {
					duration: inverseSpeed,
				},
			})
		}
	}, [props.speed])

	return active ? (
		<Sphere
			color={color}
			position={spring.position}
			isPaused={isPaused}
		/>
	) : null
}
