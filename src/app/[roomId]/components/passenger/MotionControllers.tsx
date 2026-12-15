import {
	HapticDefinition,
	HapticKey,
	HapticIntensityOptionsDefinition,
	HapticKeyDefinition,
	defaultHapticDefinition,
} from '~/definitions/stimuli/haptic'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { useEffect, useState } from 'react'
import { Controllers, useController, XRController } from '@react-three/xr'
import PrivateChannel from 'pusher-js/types/src/core/channels/private_channel'

interface Props {
	roomId: string
	isLeftOscillation: boolean
	oscillationDuration: number
	isPaused: boolean
	pusherConnectionChannel: PrivateChannel
}

interface GamepadHapticActuatorDefinition {
	pulse(value: number, duration: number): Promise<boolean>
	playEffect(
		type: 'dual-rumble' | 'vibration',
		params: {
			duration: number
			startDelay: number
			strongMagnitude: number
			weakMagnitude: number
		}
	): Promise<boolean>
}

export default function MotionControllers(props: Props) {
	const leftXrController = useController('left')
	const rightXrController = useController('right')
	const [options, setOptions] = useState<HapticDefinition>(defaultHapticDefinition)
	const hapticDefaultIntensity = 0
	const hapticLowIntensity = 0.3
	const hapticMediumIntensity = 0.6
	const hapticHighIntensity = 1

	// a helper function to convert intensity categories into numeric values
	function getNumericHapticIntensity(option: HapticIntensityOptionsDefinition): number {
		switch (option) {
			case 'LOW':
				return hapticLowIntensity
			case 'MEDIUM':
				return hapticMediumIntensity
			case 'HIGH':
				return hapticHighIntensity
			default:
				console.error('the haptic intensity "option" was set to an invalid value')
				return hapticDefaultIntensity
		}
	}

	// listen for new 'haptic' Pusher messages
	useEffect(() => {
		// update the state of the haptic options with the new data
		props.pusherConnectionChannel.bind(
			`client-${HapticKey}`,
			function (message: MessageDefinition<HapticKeyDefinition>) {
				console.log(`${message.payload.stimuliKey} message received`)
				setOptions(message.payload.data)
			}
		)
	}, [props.roomId])

	// listen for updates to 'isLeftOscillation' to know when
	// it's time to switch between left and right motion controller haptics
	useEffect(() => {
		// only activate the haptics if this stimuli is not disabled or paused
		if (!options.isDisabled && !props.isPaused) {
			// activate the haptics (but invert them so they better
			// synchronize with the "bounce" of the visual stimuli)
			activateHaptics(
				!props.isLeftOscillation,
				props.oscillationDuration,
				getNumericHapticIntensity(options.intensity)
			)
		}
	}, [props.isLeftOscillation, props.isPaused])

	// activate the haptics for a particular motion controller
	function activateHaptics(isLeftOscillation: boolean, duration: number, intensity: number) {
		// only activate the haptics if this stimuli is not disabled or paused
		if (!options.isDisabled && !props.isPaused) {
			// select the left or right motion controller
			const xrController: XRController | undefined = isLeftOscillation ? leftXrController : rightXrController

			// if the selected motion controller doesn't exist, throw an error
			if (xrController === undefined) {
				console.error(
					`The ${isLeftOscillation ? 'left' : 'right'} motion controller doesn't exist or isn't connected!`,
					xrController
				)
			}
			// if the selected motion controller does exist, proceed
			else {
				// select the haptic actuator for the motion controller (this is what we use to activate the haptics)
				// (note: we coerce the actuators into 'GamepadHapticActuatorDefinition' using the 'as' keyword because the
				// official type definitions don't fully cover them. WebXR runtimes differ in what they support: most
				// (e.g. Quest Browser) expose 'hapticActuators[]' with only 'pulse()', while browsers implementing the
				// newer Gamepad spec expose 'vibrationActuator' with 'playEffect()'. So we feature-detect each method.)
				const gamepad = xrController.inputSource.gamepad as
					| (Gamepad & {
							hapticActuators?: GamepadHapticActuatorDefinition[]
							vibrationActuator?: GamepadHapticActuatorDefinition
					  })
					| undefined
				const pulseActuator = gamepad?.hapticActuators?.[0]
				const effectActuator = gamepad?.vibrationActuator
				const controllerSide = isLeftOscillation ? 'left' : 'right'
				const onHapticsError = (error: unknown) =>
					console.error(`Error in activating haptics on the ${controllerSide} motion controller`, error)

				// prefer 'pulse' on the WebXR haptic actuator, as it is the most widely supported in XR browsers
				if (typeof pulseActuator?.pulse === 'function') {
					pulseActuator.pulse(intensity, duration).catch(onHapticsError)
				}
				// otherwise fall back to 'playEffect' on the gamepad's vibration actuator
				else if (typeof effectActuator?.playEffect === 'function') {
					effectActuator
						.playEffect('dual-rumble', {
							startDelay: 0,
							duration: duration,
							weakMagnitude: 0,
							strongMagnitude: intensity,
						})
						.catch(onHapticsError)
				}
				// if the motion controller supports neither, log an error
				else {
					console.error(`The ${controllerSide} motion controller has no supported haptic actuators!`, gamepad)
				}
			}
		}
	}

	return (
		<>
			<Controllers />
		</>
	)
}
