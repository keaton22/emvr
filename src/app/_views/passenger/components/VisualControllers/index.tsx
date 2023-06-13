import { useEffect, useState, MutableRefObject } from 'react'
import { Socket } from 'socket.io-client'
import { VisualDefinition, VisualKey, VisualKeyDefinition, defaultVisualDefinition } from '~/definitions/stimuli/visual'
import { MessageDefinition } from '~/definitions/webSocketsApi/message'
import { useSpring, SpringValue, useSpringRef } from '@react-spring/three'
import { Vector3 } from 'three'
import { calculateDuration, makeVector3 } from '~/utils'
import Sphere from './sphere'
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
	const [visualOptions, setVisualOptions] = useState<VisualDefinition | null>(null)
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

	// listen for new 'haptic' Pusher messages
	useEffect(() => {
		const passengerChannel = pusherClient.subscribe(props.roomId)

		// update the state of the haptic options with the new data
		passengerChannel.bind(VisualKey, function (message: MessageDefinition<VisualKeyDefinition>) {
			setVisualOptions(message.payload.data)
		})

		// unsubscribe from the channel to prevent duplicate connections
		return () => {
			pusherClient.unsubscribe(props.roomId)
			pusherClient.unbind(VisualKey)
		}
	}, [])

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

	// Update the duration of time it will take for the sphere to reach the left and right spring position
	// dependant on the state of the speed variable, causing the sphere to speed up and slow down upon speed change
	useEffect(() => {
		if (speed !== null) {
			let inverseSpeed = calculateDuration(speed, visualMaxDuration)
			springApi.start({
				config: {
					duration: inverseSpeed,
				},
			})
		}
	}, [speed])

	return isActive ? (
		<Sphere
			color={color}
			position={spring.position}
			isPaused={isPaused}
		/>
	) : null
}
