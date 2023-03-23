import {
	defaultHapticDefinition,
	defaultHapticIntensityOptions,
	HapticDefinition,
	HapticDefinitionKey,
	HapticIntensityOptionsDefinition,
} from '@definitions/stimuli/haptic'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { ChangeEvent, MutableRefObject, useEffect, useState } from 'react'
import { Socket } from 'socket.io-client'
import ControlPanel from '~/components/pilot/ControlPanel'
import SmoothSlider from '~/components/pilot/SmoothSlider'
import SteppedSlider from '~/components/pilot/SteppedSlider'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
}

export default function HapticControlPanel(props: Props) {
	const [isHapticsToggled, setIsHapticsToggled] = useState<boolean>(false)
	const [hapticsSpeed, setHapticsSpeed] = useState<number>(defaultHapticDefinition.speed)
	const [hapticsIntensity, setHapticsIntensity] = useState<HapticIntensityOptionsDefinition>('MEDIUM')

	// when haptics settings are changed
	useEffect(() => {
		// prevent this useEffect from being run on page load
		if (!props.isInitialRender.current) {
			const hapticWebSocketMessage: MessageDefinition = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
				payload: {
					...defaultHapticDefinition,
					isEnabled: isHapticsToggled,
					speed: hapticsSpeed,
					intensity: hapticsIntensity,
				} as HapticDefinition,
			}
			props.webSocket?.emit(HapticDefinitionKey, hapticWebSocketMessage)
		} else {
			props.isInitialRender.current = false
		}
	}, [isHapticsToggled, hapticsSpeed, hapticsIntensity])

	// handle toggled (on/off)
	function handleHapticsIsToggledChange(event: ChangeEvent<HTMLInputElement>) {
		setIsHapticsToggled(event.target.checked)
	}

	// handle speed
	function handleHapticsSpeedChange(event: ChangeEvent<HTMLInputElement>) {
		// convert speed from a string to a number
		const hapticsSpeedAsNumber = Number(event.target.value)
		setHapticsSpeed(hapticsSpeedAsNumber)
	}

	// handle intensity
	function handleHapticsIntensityChange(event: ChangeEvent<HTMLInputElement>) {
		setHapticsIntensity(event.target.value as HapticIntensityOptionsDefinition)
	}

	return (
		<div className="w-80">
			<ControlPanel
				name={HapticDefinitionKey}
				isToggled={isHapticsToggled}
				onIsToggledChanged={handleHapticsIsToggledChange}
				settings={[
					<SmoothSlider
						key="speed"
						name="speed"
						isEnabled={isHapticsToggled}
						onChange={handleHapticsSpeedChange}
						value={hapticsSpeed}
					/>,
					<SteppedSlider
						key="intensity"
						name="intensity"
						isEnabled={isHapticsToggled}
						onChange={handleHapticsIntensityChange}
						value={hapticsIntensity}
						options={defaultHapticIntensityOptions}
					/>,
				]}
			/>
		</div>
	)
}
