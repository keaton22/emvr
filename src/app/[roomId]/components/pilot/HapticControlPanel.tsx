'use client'
import {
	defaultHapticDefinition,
	defaultHapticIntensityOptions,
	HapticKey,
	HapticIntensityOptionsDefinition,
	HapticKeyDefinition,
} from '~/definitions/stimuli/haptic'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { useEffect, useState, useRef } from 'react'
import { useDebounce } from 'usehooks-ts'
import { stimuliHandler } from '~/utils/stimuliHandler'
import ControlPanel from './ControlPanel'
import SteppedSlider from 'components-oe/SteppedSlider'

interface Props {
	roomId: string | undefined
	isConnected: boolean
}

export default function HapticControlPanel(props: Props) {
	const isInitialRender = useRef(true)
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
		if (!isInitialRender.current) {
			if (props.roomId === undefined) {
				console.error("The roomId is invalid (it is currently 'undefined' but needs to be a string)!")
			} else {
				// if the connection to the room is established
				if (props.isConnected) {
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
						console.error(`error in sending stimuli message: ${error}`)
					})
				} else {
					console.error('client isnt connected to the room yet')
				}
			}
		} else {
			isInitialRender.current = false
		}
	}, [isDisabled, debouncedIntensity, intensity, props.isConnected, props.roomId])

	return (
		<div>
			<div className="flex flex-col items-center gap-4">
				<h4>Haptic Control Panel</h4>
				<button onClick={() => setIsDisabled((event) => !event)}>Haptic Toggle</button>
				<button onClick={() => setIntensity('LOW')}>Haptic Intensity</button>
			</div>

			{/* <ControlPanel
				name={HapticKey}
				isToggleSelected={!isDisabled}
				onIsToggledChanged={handleIsToggledChange}
				settings={[
					<SteppedSlider
						name="intensity"
						aria-label="intensity"
						value={intensityOptionIndex}
						options={defaultHapticIntensityOptions}
						onChange={(value) => handleIntensityChange(defaultHapticIntensityOptions, value)}
						isDisabled={isDisabled}
					/>,
				]}
			/> */}
		</div>
	)
}
