import { useEffect, useState } from 'react'
import { VisualDefinition, VisualKey, VisualKeyDefinition, defaultVisualDefinition } from '~/definitions/stimuli/visual'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { useSpring, SpringValue, animated } from '@react-spring/three'
import { makeAnimatableVector3 } from '~/utils'
import PrivateChannel from 'pusher-js/types/src/core/channels/private_channel'
interface Props {
	roomId: string
	position: SpringValue<THREE.Vector3> | null
	isLeftOscillation: boolean
	oscillationDuration: number
	isPaused: boolean
	pusherConnectionChannel: PrivateChannel
}

export default function Sphere(props: Props) {
	const [options, setOptions] = useState<VisualDefinition>(defaultVisualDefinition)
	const leftPosition = makeAnimatableVector3(-8, 0, -30)
	const rightPosition = makeAnimatableVector3(8, 0, -30)
	const defaultPosition = leftPosition
	const visibleScale = 1
	const hiddenScale = 0
	const defaultScale = hiddenScale
	const defaultScaleduration = 100

	const [positionSpring, setPositionSpring] = useSpring(
		() => ({
			position: defaultPosition,
			loop: false,
		}),
		[]
	)
	const [scaleSpring, setScaleSpring] = useSpring(
		() => ({
			scale: defaultScale,
			loop: false,
			config: {
				duration: defaultScaleduration,
			},
		}),
		[]
	)

	// listen for new 'visual' Pusher messages
	useEffect(() => {
		const passengerChannel = pusherClient.subscribe(props.roomId)

		// update the state of the haptic options with the new data
		passengerChannel.bind(VisualKey, function (message: MessageDefinition<VisualKeyDefinition>) {
			setOptions(message.payload.data)
		})

		// unsubscribe from the channel to prevent duplicate connections
		return () => {
			pusherClient.unsubscribe(props.roomId)
		}
	}, [props.roomId])

	// listen for the stimuli to be enabled or disabled
	useEffect(() => {
		// show or hide the sphere (by changing its scale)
		setScaleSpring.start({
			scale: options.isDisabled || props.isPaused ? hiddenScale : visibleScale,
		})
	}, [options.isDisabled, props.isPaused])

	// listen for updates to 'isLeftOscillation' to know when
	// it's time to move the sphere left or right
	useEffect(() => {
		// only move the sphere if this stimuli is not disabled or paused
		if (!options.isDisabled && !props.isPaused) {
			moveSphere(props.isLeftOscillation, props.oscillationDuration)
		}
	}, [props.isLeftOscillation, props.isPaused])

	// tell the sphere to animate to the left or to the right
	function moveSphere(isLeftOscillation: boolean, duration: number) {
		setPositionSpring.start({
			position: isLeftOscillation ? leftPosition : rightPosition,
			config: {
				duration: duration,
			},
		})
	}

	return (
		<animated.mesh
			castShadow
			position={positionSpring.position}
			scale={scaleSpring.scale}
		>
			<sphereGeometry
				attach="geometry"
				args={[1, 16, 16]}
			/>

			<meshStandardMaterial
				attach="material"
				color={`#${options.color}`}
				roughness={0.7}
				metalness={0.7}
			/>
		</animated.mesh>
	)
}
