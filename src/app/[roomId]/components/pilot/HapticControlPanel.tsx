'use client'
import {
	defaultHapticDefinition,
	defaultHapticIntensityOptions,
	HapticKey,
	HapticIntensityOptionsDefinition,
	HapticKeyDefinition,
} from '~/definitions/stimuli/haptic'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { useEffect, useState, MutableRefObject } from 'react'
import { useDebounce } from 'usehooks-ts'
import ControlPanel from '~/app/[roomId]/components/pilot/ControlPanel'
import SteppedSlider from '~/components/stimuli/SteppedSlider'
import { stimuliHandler } from '~/utils'
import PrivateChannel from 'pusher-js/types/src/core/channels/private_channel'

interface Props {
	roomId: string | undefined
	isPaused: boolean
	isInitialRender: MutableRefObject<boolean>
	pusherConnectionChannel: PrivateChannel
}

export default function HapticControlPanel(props: Props) {
	// in the array of default intensities, find the index of the item (intensity) in that array that matches the 'default (selected) intensity' (i.e. the defaultHapticDefinition.intensity)
	const defaultIntensityOptionIndex = defaultHapticIntensityOptions.indexOf(defaultHapticDefinition.intensity)
	const [isDisabled, setIsDisabled] = useState<boolean>(true)
	// make a state variable to track the index of the selected intensity (we will need this when working with the SteppedSlider)
	const [intensityOptionIndex, setIntensityOptionIndex] = useState<number>(defaultIntensityOptionIndex)
	const [intensity, setIntensity] = useState<HapticIntensityOptionsDefinition>(defaultHapticDefinition.intensity)
	const debouncedIntensity = useDebounce(intensity, 400)

	// handle toggled (on/off)
	function handleIsToggledChange(isSelected: boolean) {
		setIsDisabled(!isSelected)
	}

	// handle intensity
	function handleIntensityChange(options: HapticIntensityOptionsDefinition[], value: number) {
		setIntensityOptionIndex(value)
		const newHapticIntensityOption = options[value]
		setIntensity(newHapticIntensityOption as HapticIntensityOptionsDefinition)
	}

	// when  settings are changed
	useEffect(() => {
		if (!props.isInitialRender.current) {
			// if the roomId is undefined, throw an error
			if (props.roomId === undefined) {
				throw new Error(`the roomId is invalid (it is currently 'undefined' but needs to be a string)!`)
			}
			// if the connection to the room is not established, throw an error
			if (!props.isConnected) {
				throw new Error(`client is not connected to the room yet`)
			}
			const hapticPusherMessage: MessageDefinition<HapticKeyDefinition> = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
				payload: {
					stimuliKey: HapticKey,
					roomId: props.roomId,
					data: {
						...defaultHapticDefinition,
						isDisabled: isDisabled,
						intensity: debouncedIntensity,
					},
				},
			}
			// call the stimuliHandler in the `utils` directory to make a POST request
			stimuliHandler(hapticPusherMessage).catch((error) => {
				console.error(`error in sending stimuli message`, error)
			})
		} else {
			props.isInitialRender.current = false
		}
	}, [isDisabled, debouncedIntensity, intensity, props.isConnected, props.roomId, props.isInitialRender])

	return (
		<ControlPanel
			name={HapticKey}
			isToggleSelected={!isDisabled}
			isTogglePaused={props.isPaused}
			onIsToggledChanged={handleIsToggledChange}
			settings={[
				<SteppedSlider
					name="intensity"
					key={'INTENSITY'}
					aria-label="intensity"
					value={intensityOptionIndex}
					options={defaultHapticIntensityOptions}
					onChange={(value) => handleIntensityChange(defaultHapticIntensityOptions, value)}
					isDisabled={isDisabled || props.isPaused}
				/>,
			]}
		/>
	)
}
