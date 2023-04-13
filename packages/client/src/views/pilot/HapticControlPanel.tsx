import {
	defaultHapticDefinition,
	defaultHapticIntensityOptions,
	HapticDefinition,
	HapticDefinitionKey,
	HapticIntensityOptionsDefinition,
} from '@definitions/stimuli/haptic'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { MutableRefObject, useEffect, useState } from 'react'
import { Socket } from 'socket.io-client'
import ControlPanel from '~/components/pilot/ControlPanel'
import { defaultPublicSteppedSliderDefinition } from '@definitions/controls/steppedSlider'
import SteppedSlider from '~/components/pilot/SteppedSlider'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
}

export default function HapticControlPanel(props: Props) {
	const [isHapticsDisabled, setIsHapticsDisabled] = useState<boolean>(true)
	const [hapticsIntensityOptionIndex, setHapticsIntensityOptionIndex] = useState<number>(
		defaultPublicSteppedSliderDefinition.value
	)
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
					isDisabled: isHapticsDisabled,
					intensity: hapticsIntensity,
				} as HapticDefinition,
			}
			props.webSocket?.emit(HapticDefinitionKey, hapticWebSocketMessage)
		} else {
			props.isInitialRender.current = false
		}
	}, [isHapticsDisabled, hapticsIntensity])

	// handle toggled (on/off)
	function handleHapticsIsToggledChange(isSelected: boolean) {
		setIsHapticsDisabled(!isSelected)
	}

	// handle intensity
	function handleHapticsIntensityChange(options: HapticIntensityOptionsDefinition[], value: number) {
		setHapticsIntensityOptionIndex(value)
		const newHapticIntensityOption = options[value]
		setHapticsIntensity(newHapticIntensityOption as HapticIntensityOptionsDefinition)
	}

	return (
		<div className="w-80">
			<ControlPanel
				name={HapticDefinitionKey}
				isToggleSelected={!isHapticsDisabled}
				onIsToggledChanged={handleHapticsIsToggledChange}
				settings={[
					<SteppedSlider
						name="Haptic Intensity"
						aria-label="Haptic Intensity"
						value={hapticsIntensityOptionIndex}
						options={defaultHapticIntensityOptions}
						onChange={(value) => handleHapticsIntensityChange(defaultHapticIntensityOptions, value)}
						isDisabled={isHapticsDisabled}
					/>,
				]}
			/>
		</div>
	)
}
