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
import SteppedSlider, { getOptionFromIndex, OptionIndex } from '~/components/pilot/SteppedSlider'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
}

export default function HapticControlPanel(props: Props) {
	const defaultHapticsIntensityOptionIndex = 0
	const [isHapticsToggled, setIsHapticsToggled] = useState<boolean>(false)
	const [hapticsIntensityOptionIndex, setHapticsIntensityOptionIndex] = useState<OptionIndex>(
		defaultHapticsIntensityOptionIndex
	)
	const [hapticsIntensityOption, setHapticsIntensityOption] = useState<HapticIntensityOptionsDefinition>('MEDIUM')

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
					intensity: hapticsIntensityOption,
				} as HapticDefinition,
			}
			props.webSocket?.emit(HapticDefinitionKey, hapticWebSocketMessage)
		} else {
			props.isInitialRender.current = false
		}
	}, [isHapticsToggled, hapticsIntensityOption])

	// handle toggled (on/off)
	function handleHapticsIsToggledChange(isSelected: boolean) {
		setIsHapticsToggled(!isSelected)
	}

	// handle intensity
	function handleHapticsIntensityChange(value: OptionIndex) {
		setHapticsIntensityOptionIndex(value)
		const newHapticIntensityOption = getOptionFromIndex(defaultHapticIntensityOptions, value)
		setHapticsIntensityOption(newHapticIntensityOption as HapticIntensityOptionsDefinition)
	}

	return (
		<div className="w-80">
			<ControlPanel
				name={HapticDefinitionKey}
				isToggled={isHapticsToggled}
				onIsToggledChanged={handleHapticsIsToggledChange}
				settings={[
					<SteppedSlider
						value={hapticsIntensityOptionIndex}
						onChange={(value) => handleHapticsIntensityChange(value)}
						options={defaultHapticIntensityOptions}
						aria-label="Haptic Intensity"
						isDisabled={isHapticsToggled}
					/>,
				]}
			/>
		</div>
	)
}
