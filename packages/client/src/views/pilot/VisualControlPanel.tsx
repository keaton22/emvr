import {
	VisualDefinitionKey,
	VisualDefinition,
	defaultVisualDefinition,
	ColorOptionsDefinition,
	defaultVisualColorOptions,
} from '@definitions/stimuli/visual'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { ChangeEvent, useEffect, useRef, useState, MutableRefObject } from 'react'
import ControlPanel from '~/components/pilot/ControlPanel'
import SteppedSlider from '~/components/pilot/SteppedSlider'
import { Socket } from 'socket.io-client'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
}

export default function VisualControlPanel(props: Props) {
	let isInitialRender = useRef(true)
	// in the array of default colors, find the index of the item (color) in that array that matches the 'default (selected) color' (i.e. the defaultVisualDefinition.color)
	const defaultVisualColorOptionIndex = defaultVisualColorOptions.indexOf(defaultVisualDefinition.color)
	const [isVisualDisabled, setIsVisualDisabled] = useState<boolean>(true)
	// make a state variable to track the index of the selected color (we will need this when working with the SteppedSlider)
	const [visualColorOptionIndex, setVisualColorOptionIndex] = useState<number>(defaultVisualColorOptionIndex)
	const [visualColor, setVisualColor] = useState<ColorOptionsDefinition>(defaultVisualDefinition.color)

	function handleVisualIsToggledChange(isSelected: boolean) {
		setIsVisualDisabled(!isSelected)
	}

	function handleVisualColorChange(options: ColorOptionsDefinition[], value: number) {
		setVisualColorOptionIndex(value)
		const newVisualColorOption = options[value]
		setVisualColor(newVisualColorOption as ColorOptionsDefinition)
	}

	useEffect(() => {
		if (!isInitialRender.current) {
			const visualWebSocketMessage: MessageDefinition = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
				payload: {
					...defaultVisualDefinition,
					isDisabled: isVisualDisabled,
					color: visualColor,
				} as VisualDefinition,
			}
			props.webSocket?.emit(VisualDefinitionKey, visualWebSocketMessage)
			console.log('visual state changed!')
		} else {
			isInitialRender.current = false
		}
	}, [isVisualDisabled, visualColor])

	return (
		<ControlPanel
			name={VisualDefinitionKey}
			isToggleSelected={!isVisualDisabled}
			onIsToggledChanged={handleVisualIsToggledChange}
			settings={[
				<SteppedSlider
					name="Haptic Intensity"
					aria-label="Haptic Intensity"
					value={visualColorOptionIndex}
					options={defaultVisualColorOptions}
					onChange={(value) => handleVisualColorChange(defaultVisualColorOptions, value)}
					isDisabled={isVisualDisabled}
				/>,
			]}
		/>
	)
}
