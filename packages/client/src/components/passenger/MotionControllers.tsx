import { useEffect, useRef, useState } from 'react'
import { Controllers, useController, XRController } from '@react-three/xr'
import { Socket } from 'socket.io-client'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { HapticDefinition, HapticDefinitionKey, HapticIntensityOptionsDefinition } from '@definitions/stimuli/haptic'

interface Props {
	webSocket: Socket | null
	speedState: number
}

interface gamepadHapticActuatorParams {
	duration: number
	startDelay: number
	strongMagnitude: number
	weakMagnitude: number
}

interface gamepadHapticActuator extends GamepadHapticActuator {
	pulse(value: number, duration: number): Promise<boolean>
	playEffect(type: 'dual-rumble' | 'vibration', params: gamepadHapticActuatorParams): Promise<boolean>
}

export default function MotionControllers(props: Props) {
	let isInitialRender = useRef(true)
	const leftXrController = useController('left')
	const rightXrController = useController('right')
	const xrControllerHapticIntervalRef = useRef<NodeJS.Timer | null>(null)
	const [hapticOptions, setHapticOptions] = useState<HapticDefinition | null>(null)
	const [selectedSpeed, setSelectedSpeed] = useState<number>(props.speedState)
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
				console.error(`the haptic intensity "option" was set to ${option}, which is an invalid value`)
				return hapticDefaultIntensity
		}
	}

	// convert the value continuum of "speed" away from "0 to 1" and into "1 to 0"
	// so that the "duration" value is smaller as the "speed" value increases
	function calculateDuration(speed: number) {
		const speedReciprocal = 1 / speed
		const speedInverse = speedReciprocal / 10
		return speedInverse * hapticMaxDuration
	}

	// listen for new 'haptic' websocket messages
	props.webSocket?.on(HapticDefinitionKey, (message: MessageDefinition) => {
		// update the enabled or disabled state of the haptic
		setHapticOptions(message.payload as HapticDefinition)
	})

	// when the haptic state has been changed (either to enabled or disabled)
	useEffect(() => {
		// prevent this useEffect from being run on page load
		// (because the xrControllerHapticEnabled state hasn't actually been set yet)
		if (!isInitialRender.current) {
			// make sure the "payload" (hapticOptions) from the websocket isn't null
			if (hapticOptions !== null) {
				// stop or start alternating between controllers which controller is "selected"
				alternateBetweenXrControllers(leftXrController, rightXrController, hapticOptions)
			} else {
				console.error("hapticOptions variable is null and shouldn't be!")
			}
		} else {
			isInitialRender.current = false
		}
	}, [hapticOptions])

	// when the speed state has been changed
	useEffect(() => {
		if (props.speedState !== null) {
			setSelectedSpeed(Number(props.speedState))
		}
	}, [props.speedState])


	// alternate between which controller is "selected"
	function alternateBetweenXrControllers(
		leftXrController: XRController | undefined,
		rightXrController: XRController | undefined,
		hapticOptions: HapticDefinition
	) {
		const alternationDuration = calculateDuration(selectedSpeed)
		let isLeftHandSelected = true

		// stop any existing timer (otherwise the new hapticOptions will just be played "over top" of the old ones)
		clearInterval(xrControllerHapticIntervalRef.current as NodeJS.Timer)

		// start a repeating timer that toggles which controller is "selected" (and vibrate that controller)
		xrControllerHapticIntervalRef.current = setInterval(() => {
			if (isLeftHandSelected) {
				setControllerHapticActuator(leftXrController, hapticOptions)
				console.log('left hand selected!', hapticOptions)
			} else {
				setControllerHapticActuator(rightXrController, hapticOptions)
				console.log('right hand selected!', hapticOptions)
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
			?.hapticActuators[0] as gamepadHapticActuator
		const hapticDuration = calculateDuration(selectedSpeed)

		if (currentHapticOptions.isEnabled) {
			xrControllerHapticActuator.playEffect('dual-rumble', {
				startDelay: 0,
				duration: hapticDuration,
				weakMagnitude: 0,
				strongMagnitude: getNumericHapticIntensity(currentHapticOptions.intensity),
			})
		}
	}

	return (
		<>
			<Controllers />
		</>
	)
}
