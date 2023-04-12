import { SteppedSliderDefinition } from '@definitions/controls/steppedSlider'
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
import SteppedSlider from '~/components/pilot/SteppedSlider'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
}

export default function HapticControlPanel(props: Props) {
	const [isHapticsToggled, setIsHapticsToggled] = useState<boolean>(false)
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
					intensity: hapticsIntensity,
				} as HapticDefinition,
			}
			props.webSocket?.emit(HapticDefinitionKey, hapticWebSocketMessage)
		} else {
			props.isInitialRender.current = false
		}
	}, [isHapticsToggled, hapticsIntensity])

	// handle toggled (on/off)
	function handleHapticsIsToggledChange(isSelected: boolean) {
		setIsHapticsToggled(!isSelected)
	}

	// handle intensity
	function handleHapticsIntensityChange(value: HapticIntensityOptionsDefinition) {
		setHapticsIntensity(value)
	}

	return (
		<div className="w-80">
			<ControlPanel
				name={HapticDefinitionKey}
				isToggled={isHapticsToggled}
				onIsToggledChanged={handleHapticsIsToggledChange}
				settings={[
					<SteppedSlider
						key="intensity"
						name="intensity"
						isEnabled={isHapticsToggled}
						onChange={(value) => handleHapticsIntensityChange(value as HapticIntensityOptionsDefinition)}
						value={hapticsIntensity}
						options={defaultHapticIntensityOptions}
					/>,
				]}
			/>
		</div>
	)
}
