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
	const { isInitialRender, webSocket, roomId } = props
	// in the array of default intensities, find the index of the item (intensity) in that array that matches the 'default (selected) intensity' (i.e. the defaultHapticDefinition.intensity)
	const defaultHapticsIntensityOptionIndex = defaultHapticIntensityOptions.indexOf(defaultHapticDefinition.intensity)
	const [isHapticsDisabled, setIsHapticsDisabled] = useState<boolean>(true)
	// make a state variable to track the index of the selected intensity (we will need this when working with the SteppedSlider)
	const [hapticsIntensityOptionIndex, setHapticsIntensityOptionIndex] = useState<number>(
		defaultHapticsIntensityOptionIndex
	)
	const [hapticsIntensity, setHapticsIntensity] = useState<HapticIntensityOptionsDefinition>(
		defaultHapticDefinition.intensity
	)
	const [debouncedHapticsIntensity] = useDebounce(hapticsIntensity, 400)
	const [sessionStorage, setSessionStorage] = useSessionStorage('isPreviouslyDisabled', isHapticsDisabled)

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
					isDisabled: isHapticsDisabled,
					intensity: debouncedHapticsIntensity,
				} as HapticDefinition,
			}
			props.webSocket?.emit(HapticDefinitionKey, hapticWebSocketMessage)
		} else {
			props.isInitialRender.current = false
		}
	}, [isHapticsDisabled, debouncedHapticsIntensity])

	webSocket?.on('pauseState', (isPaused: boolean) => {
		if (isPaused) {
            // set the current state of the toggle in session storage so that it can return on unpause
			setSessionStorage(isHapticsDisabled)
			setIsHapticsDisabled(isPaused)
		} else {
			setIsHapticsDisabled(sessionStorage)
		}
	})

	return (
		<div>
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
