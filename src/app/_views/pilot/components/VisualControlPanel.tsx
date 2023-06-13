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
import stimuliHandler from '../actions/stimuliHandler'


interface Props {
	roomId: string | undefined
}


export default function VisualControlPanel(props: Props) {
	let isInitialRender = useRef(true)
	// in the array of default colors, find the index of the item (color) in that array that matches the 'default (selected) color' (i.e. the defaultDefinition.color)
	const defaultColorOptionIndex = defaultVisualColorOptions.indexOf(defaultVisualDefinition.color)
	const [isDisabled, setIsDisabled] = useState<boolean>(true)
	// make a state variable to track the index of the selected color (we will need this when working with the SteppedSlider)
	const [ColorOptionIndex, setColorOptionIndex] = useState<number>(defaultColorOptionIndex)
	const [Color, setColor] = useState<ColorOptionsDefinition>(defaultVisualDefinition.color)
	const debouncedColor = useDebounce(Color, 400)

	function handleIsToggledChange(isSelected: boolean) {
		setIsDisabled(!isSelected)
	}

	function handleColorChange(options: ColorOptionsDefinition[], value: number) {
		setColorOptionIndex(value)
		const newColorOption = options[value]
		setColor(newColorOption as ColorOptionsDefinition)
	}

	// when  settings are changed
	useEffect(() => {
		if (!isInitialRender.current) {
			if (props.roomId === undefined) {
				console.error("The roomId is invalid (it is currently 'undefined' but needs to be a string)!")
			} else {
                const visualPusherMessage: MessageDefinition<VisualKeyDefinition> = {
                    sender: 'PILOT',
                    recipient: 'SERVER',
                    action: 'REQUEST',
                    payload: {
                        stimuliKey: VisualKey,
                        roomId: props.roomId,
                        data: {
                            ...defaultVisualDefinition,
                            isDisabled: isDisabled,
                            color: debouncedColor,
                        },
                    },
                }
                // call the stimuliHandler in the `actions` directory to make a POST request
				stimuliHandler(visualPusherMessage)
			}
		} else {
			isInitialRender.current = false
		}
	}, [isDisabled, debouncedColor])

	return (
		<div className="flex flex-col items-center gap-4">
			<h4> Control Panel</h4>
			<button onClick={() => setIsDisabled((e) => !e)}> Toggle</button>
			<button onClick={(e) => setColor('FF0000')}> Color</button>
		</div>

		//     <ControlPanel
		//     name={Key}
		//     isToggleSelected={!isDisabled}
		//     onIsToggledChanged={handleIsToggledChange}
		//     settings={[
		//         <SteppedSlider
		//             name=" Color"
		//             aria-label=" Color"
		//             value={ColorOptionIndex}
		//             options={defaultColorOptions}
		//             onChange={(value) => handleColorChange(defaultColorOptions, value)}
		//             isDisabled={isDisabled}
		//         />,
		//     ]}
		// />
	)
}
