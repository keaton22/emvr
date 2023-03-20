import { ChangeEvent, useEffect, useRef, useState } from 'react'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import {
	HapticDefinition,
	HapticDefinitionKey,
	HapticIntensityOptionsDefinition,
	defaultHapticDefinition,
	defaultHapticIntensityOptions,
} from '@definitions/stimuli/haptic'
import ControlPanel from '~/components/pilot/ControlPanel'
import { Socket } from 'socket.io-client'
import SteppedSlider from '~/components/pilot/SteppedSlider'
import SmoothSlider from '~/components/pilot/SmoothSlider'

interface Props {
	webSocket: Socket | null
}

export default function Home(props: Props) {
	let isInitialRender = useRef(true)
	const [isHapticsToggled, setIsHapticsToggled] = useState<boolean>(false)
	const [hapticsSpeed, setHapticsSpeed] = useState<number>(defaultHapticDefinition.speed)
	const [hapticsIntensity, setHapticsIntensity] = useState<HapticIntensityOptionsDefinition>('MEDIUM')

	// haptics - handle toggled (on/off)
	function handleHapticsIsToggledChange(event: ChangeEvent<HTMLInputElement>) {
		setIsHapticsToggled(event.target.checked)
	}

	// haptics - handle speed
	function handleHapticsSpeedChange(event: ChangeEvent<HTMLInputElement>) {
		// convert speed from a string to a number
		const hapticsSpeedAsNumber = Number(event.target.value)
		setHapticsSpeed(hapticsSpeedAsNumber)
	}

	// haptics - handle intensity
	function handleHapticsIntensityChange(event: ChangeEvent<HTMLInputElement>) {
		setHapticsIntensity(event.target.value as HapticIntensityOptionsDefinition)
	}

	// when haptics settings are changed
	useEffect(() => {
		// prevent this useEffect from being run on page load
		if (!isInitialRender.current) {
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

			// console.log('haptics state changed!')
		} else {
			isInitialRender.current = false
		}
	}, [isHapticsToggled, hapticsSpeed, hapticsIntensity])

	const settings: JSX.Element[] = [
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
	]

	return (
		<div className="flex flex-col items-center gap-4">
			<h2 className="text-center">Pilot Controls</h2>

			<div className="w-80">
				<ControlPanel
					name={HapticDefinitionKey}
					isToggled={isHapticsToggled}
					onIsToggledChanged={handleHapticsIsToggledChange}
					settings={settings}
				/>
			</div>
		</div>
	)
}
