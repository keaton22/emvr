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
		const passengerChannel = pusherClient.subscribe(props.roomId)

		// update the state of the haptic options with the new data
		passengerChannel.bind(HapticKey, function (message: MessageDefinition<HapticKeyDefinition>) {
			console.log(`${message.payload.stimuliKey} message received`)
			setOptions(message.payload.data)
		})

		// unsubscribe from the channel to prevent duplicate connections
		return () => {
			pusherClient.unsubscribe(props.roomId)
		}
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
				// (note: we have to coerce the 'xrControllerHapticActuator' into being the type 'GamepadHapticActuatorDefiniton'
				// using the 'as' keyword because the official type definition for a gamepad doesn't include the 'playEffect'
				// method at the time of writing)
				const xrControllerHapticActuator: GamepadHapticActuatorDefinition | undefined = xrController.inputSource
					.gamepad?.hapticActuators[0] as GamepadHapticActuatorDefinition | undefined

				// if the motion controller object has no haptic actuator, throw an error
				if (xrControllerHapticActuator === undefined) {
					console.error(
						`The ${isLeftOscillation ? 'left' : 'right'} motion controller has no haptic actuators!`,
						xrControllerHapticActuator
					)
				}
				// if the motion controller does have a haptic actuator, proceed
				else {
					// activate the motion controller haptics
					xrControllerHapticActuator
						.playEffect('dual-rumble', {
							startDelay: 0,
							duration: duration,
							weakMagnitude: 0,
							strongMagnitude: intensity,
						})
						.catch(() => {
							throw new Error('error in activating haptics')
						})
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
