'use client'
import { useEffect, useState, MutableRefObject, useRef } from 'react'
import {
	VisualKey,
	VisualKeyDefinition,
	defaultVisualDefinition,
	ColorOptionsDefinition,
	defaultVisualColorOptions,
} from '~/definitions/stimuli/visual'
import { MessageDefinition } from '~/definitions/webSocketsApi/message'
import { useDebounce } from 'usehooks-ts'

async function visualStimuliHandler(
	roomId: string,
	isVisualDisabled: boolean,
	debouncedVisualColor: ColorOptionsDefinition
) {
	const visualPusherMessage: MessageDefinition<VisualKeyDefinition> = {
		sender: 'PILOT',
		recipient: 'SERVER',
		action: 'REQUEST',
		payload: {
			stimuliKey: VisualKey,
			roomId: roomId,
			data: {
				...defaultVisualDefinition,
				isDisabled: isVisualDisabled,
				color: debouncedVisualColor,
			},
		},
	}
	try {
		const response = await fetch('/api/pusher/stimuli', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(visualPusherMessage),
		})
		const message = await response.json()
		console.log(message)
	} catch {
		console.error('Error in POST request to update visual stimuli')
	}
}

interface Props {
	isInitialRender: MutableRefObject<boolean>
	roomId: string | undefined
}

export default function VisualControlPanel(props: Props) {
	let isInitialRender = useRef(true)
	// in the array of default colors, find the index of the item (color) in that array that matches the 'default (selected) color' (i.e. the defaultVisualDefinition.color)
	const defaultVisualColorOptionIndex = defaultVisualColorOptions.indexOf(defaultVisualDefinition.color)
	const [isVisualDisabled, setIsVisualDisabled] = useState<boolean>(true)
	// make a state variable to track the index of the selected color (we will need this when working with the SteppedSlider)
	const [visualColorOptionIndex, setVisualColorOptionIndex] = useState<number>(defaultVisualColorOptionIndex)
	const [visualColor, setVisualColor] = useState<ColorOptionsDefinition>(defaultVisualDefinition.color)
	const debouncedVisualColor = useDebounce(visualColor, 400)

	function handleVisualIsToggledChange(isSelected: boolean) {
		setIsVisualDisabled(!isSelected)
		console.log('is visual disabled?', isVisualDisabled)
	}

	function handleVisualColorChange(options: ColorOptionsDefinition[], value: number) {
		setVisualColorOptionIndex(value)
		const newVisualColorOption = options[value]
		setVisualColor(newVisualColorOption as ColorOptionsDefinition)
	}

	// when visual settings are changed
	useEffect(() => {
		if (!isInitialRender.current) {
			if (props.roomId === undefined) {
				console.error("The roomId is invalid (it is currently 'undefined' but needs to be a string)!")
			} else {
				visualStimuliHandler(props.roomId, isVisualDisabled, debouncedVisualColor)
			}
		} else {
			isInitialRender.current = false
		}
	}, [isVisualDisabled, debouncedVisualColor])

	return (
		<div className="flex flex-col items-center gap-4">
			<h4>Visual Control Panel</h4>
			<button onClick={(e) => setIsVisualDisabled(false)}>Visual Toggle</button>
			<button onClick={(e) => setVisualColor('FF0000')}>Visual Color</button>
		</div>

		//     <ControlPanel
		//     name={VisualKey}
		//     isToggleSelected={!isVisualDisabled}
		//     onIsToggledChanged={handleVisualIsToggledChange}
		//     settings={[
		//         <SteppedSlider
		//             name="Visual Color"
		//             aria-label="Visual Color"
		//             value={visualColorOptionIndex}
		//             options={defaultVisualColorOptions}
		//             onChange={(value) => handleVisualColorChange(defaultVisualColorOptions, value)}
		//             isDisabled={isVisualDisabled}
		//         />,
		//     ]}
		// />
	)
}
