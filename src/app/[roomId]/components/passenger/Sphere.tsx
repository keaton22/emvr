import { useEffect, useState, MutableRefObject } from 'react'
import { VisualDefinition, VisualKey, VisualKeyDefinition, defaultVisualDefinition } from '~/definitions/stimuli/visual'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { useSpring, SpringValue, useSpringRef, animated } from '@react-spring/three'
import { Vector3 } from 'three'
import { calculateDuration, makeVector3 } from '~/utils/stimuli'
import { pusherClient } from '~/lib/pusher'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	position: SpringValue<THREE.Vector3> | null
	speed: number
	roomId: string
}

export default function VisualControllers(props: Props) {
	const { isInitialRender, speed } = props

	const [isActive, setIsActive] = useState(false)
	const [isPaused, setIsPaused] = useState(false)
	const [visualOptions, setVisualOptions] = useState<VisualDefinition>(defaultVisualDefinition)
	const [color, setColor] = useState<number | string>(defaultVisualDefinition.color)
	const [spherePosition] = useState(() => new Vector3())

	const visualMaxDuration = 2000
	const middlePosition = makeVector3(0, 0, -30)
	const leftPosition = makeVector3(-8, 0, -30)
	const rightPosition = makeVector3(8, 0, -30)

	const springApi = useSpringRef()
	const [spring] = useSpring(
		() => ({
			ref: springApi,
			position: middlePosition,
			to: [{ position: rightPosition }, { position: leftPosition }],
			onChange: ({ value }) => {
				spherePosition.set(value.position[0], value.position[1], value.position[2])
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

	function handleVisualToggle() {
		if (visualOptions?.isDisabled) {
			setIsPaused(true)
		} else {
			setIsActive(true)
			setColor(Number('0x' + visualOptions?.color))
			setIsPaused(false)
		}
	}

	// listen for new 'visual' Pusher messages
	useEffect(() => {
		const passengerChannel = pusherClient.subscribe(props.roomId)

		// update the state of the haptic options with the new data
		passengerChannel.bind(VisualKey, function (message: MessageDefinition<VisualKeyDefinition>) {
			console.log(`${message.payload.stimuliKey} message received`)
			setVisualOptions(message.payload.data)
		})

		// unsubscribe from the channel to prevent duplicate connections
		return () => {
			pusherClient.unsubscribe(props.roomId)
			pusherClient.unbind(VisualKey)
		}
	}, [props.roomId])

	//
	useEffect(() => {
		if (!isInitialRender.current) {
			handleVisualToggle()
		} else {
			isInitialRender.current = false
		}
	}, [visualOptions, springApi])

	// listen for updates to speed and set the 'duration' of how long it will take for
	// the sphere to hit the left & right position based on the inverted number
	useEffect(() => {
		if (speed !== null) {
			const inverseSpeed = calculateDuration(speed, visualMaxDuration)
			springApi.start({
				config: {
					duration: inverseSpeed,
				},
			})
		}
	}, [speed])

	return isActive ? (
		<animated.mesh
			castShadow
			position={spring.position as any as Vector3}
			scale={isPaused ? 0.000001 : 1}
		>
			<sphereGeometry
				attach="geometry"
				args={[1, 16, 16]}
			/>

			<meshStandardMaterial
				attach="material"
				color={color}
				roughness={0.7}
				metalness={0.7}
			/>
		</animated.mesh>
	) : null
}
