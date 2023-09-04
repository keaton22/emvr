'use client'
import {
	defaultHapticDefinition,
	defaultHapticIntensityOptions,
	HapticKey,
	HapticIntensityOptionsDefinition,
	HapticKeyDefinition,
} from '~/definitions/stimuli/haptic'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { useEffect, useState, MutableRefObject, Dispatch, SetStateAction } from 'react'
import { useDebounce } from 'usehooks-ts'
import ControlPanel from '~/app/[roomId]/components/pilot/ControlPanel'
import SteppedSlider from '~/components/stimuli/SteppedSlider'
import PrivateChannel from 'pusher-js/types/src/core/channels/private_channel'

interface Props {
	roomId: string | undefined
	isPaused: boolean
	isDisabled: boolean
	setIsDisabled: Dispatch<SetStateAction<boolean>>
	isInitialRender: MutableRefObject<boolean>
	pusherConnectionChannel: PrivateChannel
}

export default function HapticControlPanel(props: Props) {
	// in the array of default intensities, find the index of the item (intensity) in that array that matches the 'default (selected) intensity' (i.e. the defaultHapticDefinition.intensity)
	const defaultIntensityOptionIndex = defaultHapticIntensityOptions.indexOf(defaultHapticDefinition.intensity)
	// make a state variable to track the index of the selected intensity (we will need this when working with the SteppedSlider)
	const [intensityOptionIndex, setIntensityOptionIndex] = useState<number>(defaultIntensityOptionIndex)
	const [intensity, setIntensity] = useState<HapticIntensityOptionsDefinition>(defaultHapticDefinition.intensity)
	const debouncedIntensity = useDebounce(intensity, 400)

	// handle toggled (on/off)
	function handleIsToggledChange(isSelected: boolean) {
		props.setIsDisabled(!isSelected)
	}

	// handle intensity
	function handleIntensityChange(options: HapticIntensityOptionsDefinition[], value: number) {
		setIntensityOptionIndex(value)
		const newHapticIntensityOption = options[value]
		setIntensity(newHapticIntensityOption as HapticIntensityOptionsDefinition)
	}

	// when any 'settings' are changed
	useEffect(() => {
		// update the 'initial render' state ref
		if (props.isInitialRender.current) {
			props.isInitialRender.current = false
		}
		// if the room is invalid
		else if (props.roomId === undefined) {
			console.error("the roomId is invalid (it is currently 'undefined' but needs to be a string)!")
		}
		// if all is good
		else {
			console.log('haptic settings updated!')
			// create a pusher message to send to the passenger whenever the settings are changed
			const pusherMessage: MessageDefinition<HapticKeyDefinition> = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
				payload: {
					stimuliKey: HapticKey,
					roomId: props.roomId,
					data: {
						...defaultHapticDefinition,
						isDisabled: props.isDisabled,
						intensity: debouncedIntensity,
					},
				},
			}
			// trigger a 'haptic' message to any clients listening on this 'connection' channel
			const pusherChannel = `client-${pusherMessage.payload.stimuliKey}`
			props.pusherConnectionChannel.trigger(pusherChannel, pusherMessage)
		}
	}, [props.isDisabled, debouncedIntensity, props.pusherConnectionChannel, props.roomId, props.isInitialRender])

	return (
		<ControlPanel
			name={HapticKey}
			isToggleSelected={!props.isDisabled}
			isTogglePaused={props.isPaused}
			onIsToggledChanged={handleIsToggledChange}
			settings={[
				<SteppedSlider
					name="intensity"
					key={'INTENSITY'}
					aria-label="intensity"
					value={intensityOptionIndex}
					hasMinMax={false}
					options={defaultHapticIntensityOptions}
					onChange={(value) => handleIntensityChange(defaultHapticIntensityOptions, value)}
					isDisabled={props.isDisabled}
				/>,
			]}
		/>
	)
}
