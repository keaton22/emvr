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
import SteppedSlider from '~/components/pilot/SteppedSlider'
import { useDebounce } from 'use-debounce'
import { useSessionStorage } from 'usehooks-ts'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
	roomId?: string
}

export default function HapticControlPanel(props: Props) {
	// in the array of default intensities, find the index of the item (intensity) in that array that matches the 'default (selected) intensity' (i.e. the defaultHapticDefinition.intensity)
	const defaultHapticsIntensityOptionIndex = defaultHapticIntensityOptions.indexOf(defaultHapticDefinition.intensity)
	const [isDisabled, setIsDisabled] = useState<boolean>(defaultHapticDefinition.isDisabled)
	// save the previous state of isDisabled during pause event
	const [isPreviouslyDisabled, setIsPreviouslyDisabled] = useState<boolean>(defaultHapticDefinition.isDisabled)
	// make a state variable to track the index of the selected intensity (we will need this when working with the SteppedSlider)
	const [hapticsIntensityOptionIndex, setHapticsIntensityOptionIndex] = useState<number>(
		defaultHapticsIntensityOptionIndex
	)
	const [hapticsIntensity, setHapticsIntensity] = useState<HapticIntensityOptionsDefinition>(
		defaultHapticDefinition.intensity
	)
	const [debouncedHapticsIntensity] = useDebounce(hapticsIntensity, 400)

	// handle toggled (on/off)
	function handleHapticsIsToggledChange(isSelected: boolean) {
		setIsDisabled(!isSelected)
	}

	// handle intensity
	function handleHapticsIntensityChange(options: HapticIntensityOptionsDefinition[], value: number) {
		setHapticsIntensityOptionIndex(value)
		const newHapticIntensityOption = options[value]
		setHapticsIntensity(newHapticIntensityOption as HapticIntensityOptionsDefinition)
	}

	// when haptics settings are changed
	useEffect(() => {
		// prevent this useEffect from being run on page load
		if (!props.isInitialRender.current) {
			const hapticWebSocketMessage: MessageDefinition = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
				roomId: props.roomId,
				payload: {
					...defaultHapticDefinition,
					isDisabled: isDisabled,
					intensity: debouncedHapticsIntensity,
				} as HapticDefinition,
			}
			props.webSocket?.emit(HapticDefinitionKey, hapticWebSocketMessage)
		} else {
			props.isInitialRender.current = false
		}
	}, [isDisabled, debouncedHapticsIntensity])

	props.webSocket?.on('pauseState', (isPaused: boolean) => {
		if (isPaused) {
			setIsPreviouslyDisabled(isDisabled)
			setIsDisabled(isPaused)
		} else {
			setIsDisabled(isPreviouslyDisabled)
		}
	})

	return (
		<div>
			<ControlPanel
				name={HapticDefinitionKey}
				isToggleSelected={!isDisabled}
				onIsToggledChanged={handleHapticsIsToggledChange}
				settings={[
					<SteppedSlider
						name="Haptic Intensity"
						aria-label="Haptic Intensity"
						value={hapticsIntensityOptionIndex}
						options={defaultHapticIntensityOptions}
						onChange={(value) => handleHapticsIntensityChange(defaultHapticIntensityOptions, value)}
						isDisabled={isDisabled}
					/>,
				]}
			/>
		</div>
	)
}
