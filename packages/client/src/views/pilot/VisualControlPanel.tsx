import {
	VisualDefinitionKey,
	VisualDefinition,
	defaultVisualDefinition,
	ColorOptionsDefinition,
	defaultVisualColorOptions,
} from '@definitions/stimuli/visual'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { useEffect, useRef, useState, MutableRefObject } from 'react'
import ControlPanel from '~/components/pilot/ControlPanel'
import SteppedSlider from '~/components/pilot/SteppedSlider'
import { Socket } from 'socket.io-client'
import { useDebounce } from 'use-debounce'
import { useSessionStorage } from 'usehooks-ts'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
	roomId?: string
}

export default function VisualControlPanel(props: Props) {
	// in the array of default colors, find the index of the item (color) in that array that matches the 'default (selected) color' (i.e. the defaultVisualDefinition.color)
	const defaultVisualColorOptionIndex = defaultVisualColorOptions.indexOf(defaultVisualDefinition.color)
	const [isDisabled, setIsDisabled] = useState<boolean>(defaultVisualDefinition.isDisabled)
	// save the previous state of isDisabled during pause event
	const [isPreviouslyDisabled, setIsPreviouslyDisabled] = useState<boolean>(defaultVisualDefinition.isDisabled)
	// make a state variable to track the index of the selected color (we will need this when working with the SteppedSlider)
	const [visualColorOptionIndex, setVisualColorOptionIndex] = useState<number>(defaultVisualColorOptionIndex)
	const [visualColor, setVisualColor] = useState<ColorOptionsDefinition>(defaultVisualDefinition.color)
	const [debouncedVisualColor] = useDebounce(visualColor, 400)
	const [sessionStorage, setSessionStorage] = useSessionStorage('isPreviouslyDisabled', isDisabled)

	function handleVisualIsToggledChange(isSelected: boolean) {
		setIsDisabled(!isSelected)
	}

	function handleVisualColorChange(options: ColorOptionsDefinition[], value: number) {
		setVisualColorOptionIndex(value)
		const newVisualColorOption = options[value]
		setVisualColor(newVisualColorOption as ColorOptionsDefinition)
	}

	useEffect(() => {
		if (!props.isInitialRender.current) {
			const visualWebSocketMessage: MessageDefinition = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
				roomId: props.roomId,
				payload: {
					...defaultVisualDefinition,
					isDisabled: isDisabled,
					color: debouncedVisualColor,
				} as VisualDefinition,
			}
			props.webSocket?.emit(VisualDefinitionKey, visualWebSocketMessage)
			console.log('visual state changed!')
		} else {
			props.isInitialRender.current = false
		}
	}, [isDisabled, debouncedVisualColor])

	props.webSocket?.on('pauseState', (isPaused: boolean) => {
		if (isPaused) {
			setIsPreviouslyDisabled(isDisabled)
			setIsDisabled(isPaused)
		} else {
			setIsDisabled(isPreviouslyDisabled)
		}
	})

	return (
		<ControlPanel
			name={VisualDefinitionKey}
			isToggleSelected={!isDisabled}
			onIsToggledChanged={handleVisualIsToggledChange}
			settings={[
				<SteppedSlider
					name="Visual Color"
					aria-label="Visual Color"
					value={visualColorOptionIndex}
					options={defaultVisualColorOptions}
					onChange={(value) => handleVisualColorChange(defaultVisualColorOptions, value)}
					isDisabled={isDisabled}
				/>,
			]}
		/>
	)
}
