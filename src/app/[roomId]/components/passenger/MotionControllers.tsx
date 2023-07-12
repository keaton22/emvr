import { useEffect, useRef, useState } from 'react'
import { Controllers, useController, XRController } from '@react-three/xr'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import {
	HapticDefinition,
	HapticKey,
	HapticIntensityOptionsDefinition,
	HapticKeyDefinition,
	defaultHapticDefinition,
} from '~/definitions/stimuli/haptic'
import { pusherClient } from '~/lib/pusher'
import { calculateDuration } from '~/utils/stimuli'

interface Props {
	speed: number
	roomId: string
}

interface gamepadHapticActuatorParams {
	duration: number
	startDelay: number
	strongMagnitude: number
	weakMagnitude: number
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
	const isInitialRender = useRef(true)
	const leftXrController = useController('left')
	const rightXrController = useController('right')
	const xrControllerHapticIntervalRef = useRef<NodeJS.Timer | null>(null)
	const [hapticOptions, setHapticOptions] = useState<HapticDefinition>(defaultHapticDefinition)
	const hapticMaxDuration = 3000
	const hapticDefaultIntensity = 0
	const hapticLowIntensity = 0.3
	const hapticMediumIntensity = 0.6
	const hapticHighIntensity = 1

	useEffect(() => {
		console.log('left controller found!')
	}, [leftXrController])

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
			setHapticOptions(message.payload.data)
		})

		// unsubscribe from the channel to prevent duplicate connections
		return () => {
			pusherClient.unsubscribe(props.roomId)
			pusherClient.unbind(HapticKey)
		}
	}, [props.roomId])

	// when the haptic state has been updated
	useEffect(() => {
		// prevent this useEffect from being run on page load
		// (because the xrControllerHapticEnabled state hasn't actually been set yet)
		if (!isInitialRender.current) {
			// stop or start alternating between controllers which controller is "selected"
			alternateBetweenXrControllers(leftXrController, rightXrController, hapticOptions)
		} else {
			isInitialRender.current = false
		}
	}, [hapticOptions, props.speed])

	// alternate between which controller is "selected"
	function alternateBetweenXrControllers(
		leftXrController: XRController | undefined,
		rightXrController: XRController | undefined,
		hapticOptions: HapticDefinition
	) {
		const alternationDuration = calculateDuration(props.speed, hapticMaxDuration)
		let isLeftHandSelected = true

		// stop any existing timer (otherwise the new hapticOptions will just be played "over top" of the old ones)
		clearInterval(xrControllerHapticIntervalRef.current as NodeJS.Timer)

		// start a repeating timer that toggles which controller is "selected" (and vibrate that controller)
		xrControllerHapticIntervalRef.current = setInterval(() => {
			if (isLeftHandSelected) {
				setControllerHapticActuator(leftXrController, hapticOptions)
				// console.log('left hand selected!', hapticOptions)
			} else {
				setControllerHapticActuator(rightXrController, hapticOptions)
				// console.log('right hand selected!', hapticOptions)
			}

			// switch which controller is "selected" for next time
			isLeftHandSelected = !isLeftHandSelected
		}, alternationDuration)
	}

	// vibrate a controller
	function setControllerHapticActuator(xrController: XRController | undefined, hapticOptions: HapticDefinition) {
		// make a "local copy" of the hapticOptions so that if the
		// hapticOptions state changes mid-cycle, the current cycle
		// can persist with the currentHapticOptions instead of being interrupted
		const currentHapticOptions = hapticOptions

		const xrControllerHapticActuator = xrController?.inputSource.gamepad
			?.hapticActuators[0] as GamepadHapticActuatorDefinition | undefined
		const hapticDuration = calculateDuration(props.speed, hapticMaxDuration)

		if (!currentHapticOptions.isDisabled && xrControllerHapticActuator !== undefined) {
			xrControllerHapticActuator
				.playEffect('dual-rumble', {
					startDelay: 0,
					duration: hapticDuration,
					weakMagnitude: 0,
					strongMagnitude: getNumericHapticIntensity(currentHapticOptions.intensity),
				})
				.catch((error) => {
					console.error(error)
				})
		}
	}

	return (
		<>
			<Controllers />
		</>
	)
}
