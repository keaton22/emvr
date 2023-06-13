import { useEffect, useState } from 'react'
import { Socket } from 'socket.io-client'
import { VisualDefinition, VisualKey, VisualKeyDefinition, defaultVisualDefinition } from '@definitions/stimuli/visual'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { useSpring, animated } from '@react-spring/three'
import { makeAnimatableVector3 } from '~/utils'

interface Props {
	webSocket: Socket | null
	isLeftOscillation: boolean
	oscillationDuration: number
}

export default function VisualControllers(props: Props) {
	const { webSocket, isLeftOscillation, oscillationDuration } = props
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

	// listen for incoming 'visual' websocket messages
	webSocket?.on(VisualKey, (message: MessageDefinition<VisualKeyDefinition>) => {
		// update the state of the visualOptions
		setOptions(message.payload.data)
	})

	// listen for the stimuli to be enabled or disabled
	useEffect(() => {
		// show or hide the sphere (by changing its scale)
		setScaleSpring.start({
			scale: options.isDisabled ? hiddenScale : visibleScale,
		})
	}, [options.isDisabled])

	// listen for updates to 'isLeftOscillation' to know when
	// it's time to move the sphere left or right
	useEffect(() => {
		// only move the sphere if this stimuli is not disabled
		if (!options.isDisabled) {
			moveSphere(isLeftOscillation, oscillationDuration)
		}
	}, [isLeftOscillation])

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
