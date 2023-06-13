'use client'
import {
	defaultHapticDefinition,
	defaultHapticIntensityOptions,
	HapticKey,
	HapticIntensityOptionsDefinition,
	HapticKeyDefinition,
} from '~/definitions/stimuli/haptic'
import { MessageDefinition, StimuliPayloadDefinition } from '~/definitions/webSocketsApi/message'
import { MutableRefObject, useEffect, useState } from 'react'
import { Socket } from 'socket.io-client'
// import ControlPanel from '~/components/pilot/ControlPanel'
// import SteppedSlider from '~/components/pilot/SteppedSlider'
import { useDebounce } from 'usehooks-ts'
import { pusherClient } from '~/lib/pusher'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	roomId: string | undefined
}

async function hapticStimuliHandler(
    roomId: string,
    isHapticsDisabled: boolean,
    debouncedHapticsIntensity: HapticIntensityOptionsDefinition
) {
    const hapticPusherMessage: MessageDefinition<HapticKeyDefinition> = {
        sender: 'PILOT',
        recipient: 'SERVER',
        action: 'REQUEST',
        payload: {
            stimuliKey: HapticKey,
            roomId: roomId,
            data: {
                ...defaultHapticDefinition,
                isDisabled: isHapticsDisabled,
                intensity: debouncedHapticsIntensity,
            },
        },
    }
    try {
        const response =
        await fetch('/api/pusher/stimuli', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(hapticPusherMessage),
        })
        const message = await response.json()
        console.log(message)
    } catch {
        console.error('Error in POST request to update haptic stimuli')
    }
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
		!props.isInitialRender.current
			? // if the roomId is not valid
			  props.roomId === undefined
				? // throw an error
				  console.error("The roomId is invalid (it is currently 'undefined' but needs to be a string)!")
				: // ELSE trigger the function to send a POST request to Pusher
				  hapticStimuliHandler(props.roomId, isHapticsDisabled, debouncedHapticsIntensity)
			: (props.isInitialRender.current = false)
	}, [isHapticsDisabled, debouncedHapticsIntensity, hapticsIntensity])


	return (
		<div className="flex flex-col items-center gap-4">
			<h4>Haptic Control Panel</h4>
			<button onClick={(e) => handleHapticsIsToggledChange(true)}>Haptic Toggle</button>
			<button onClick={(e) => setHapticsIntensity('LOW')}>Haptic Intensity</button>
		</div>

		// <div>
		// 	<ControlPanel
		// 		name={HapticKey}
		// 		isToggleSelected={!isHapticsDisabled}
		// 		onIsToggledChanged={handleHapticsIsToggledChange}
		// 		settings={[
		// 			<SteppedSlider
		// 				name="Haptic Intensity"
		// 				aria-label="Haptic Intensity"
		// 				value={hapticsIntensityOptionIndex}
		// 				options={defaultHapticIntensityOptions}
		// 				onChange={(value) => handleHapticsIntensityChange(defaultHapticIntensityOptions, value)}
		// 				isDisabled={isHapticsDisabled}
		// 			/>,
		// 		]}
		// 	/>
		// </div>
	)
}
