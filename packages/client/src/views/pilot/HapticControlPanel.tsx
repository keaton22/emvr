import {
	defaultHapticDefinition,
	defaultHapticIntensityOptions,
	HapticDefinition,
	HapticKey,
	HapticIntensityOptionsDefinition,
	HapticKeyDefinition,
} from '@definitions/stimuli/haptic'
import { MessageDefinition, StimuliPayloadDefinition } from '@definitions/webSocketsApi/message'
import { MutableRefObject, useEffect, useState } from 'react'
import { Socket } from 'socket.io-client'
import ControlPanel from '~/components/pilot/ControlPanel'
import SteppedSlider from '~/components/pilot/SteppedSlider'
import { useDebounce } from 'usehooks-ts'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
	roomId: string | undefined
}

export default function HapticControlPanel(props: Props) {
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
	const debouncedHapticsIntensity = useDebounce(hapticsIntensity, 400)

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
			// if the roomId is not valid
			if (props.roomId === undefined) {
				console.error("The roomId is invalid (it is currently 'undefined' but needs to be a string)!")
			}
			// if the roomId is valid
			else {
				const hapticWebSocketMessage: MessageDefinition<HapticKeyDefinition> = {
					sender: 'PILOT',
					recipient: 'SERVER',
					action: 'REQUEST',
					payload: {
						roomId: props.roomId,
						data: {
							...defaultHapticDefinition,
							isDisabled: isHapticsDisabled,
							intensity: debouncedHapticsIntensity,
						} satisfies HapticDefinition,
					} satisfies StimuliPayloadDefinition<HapticKeyDefinition>,
				}
				props.webSocket?.emit(HapticKey, hapticWebSocketMessage)
			}
		} else {
			props.isInitialRender.current = false
		}
	}, [isHapticsDisabled, debouncedHapticsIntensity])

	return (
		<div>
			<ControlPanel
				name={HapticKey}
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
