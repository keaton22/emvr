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
	room: string | null
}

export default function VisualControlPanel(props: Props) {
	// let isInitialRender = useRef(true)
	const { isInitialRender, webSocket, room } = props
	// in the array of default colors, find the index of the item (color) in that array that matches the 'default (selected) color' (i.e. the defaultVisualDefinition.color)
	const defaultVisualColorOptionIndex = defaultVisualColorOptions.indexOf(defaultVisualDefinition.color)
	const [isVisualDisabled, setIsVisualDisabled] = useState<boolean>(true)
	// make a state variable to track the index of the selected color (we will need this when working with the SteppedSlider)
	const [visualColorOptionIndex, setVisualColorOptionIndex] = useState<number>(defaultVisualColorOptionIndex)
	const [visualColor, setVisualColor] = useState<ColorOptionsDefinition>(defaultVisualDefinition.color)
	const [debouncedVisualColor] = useDebounce(visualColor, 400)
	const [sessionStorage, setSessionStorage] = useSessionStorage('isPreviouslyDisabled', isVisualDisabled)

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
				room: room,
				payload: {
					...defaultVisualDefinition,
					isDisabled: isVisualDisabled,
					color: debouncedVisualColor,
				} as VisualDefinition,
			}
			webSocket?.emit(VisualDefinitionKey, visualWebSocketMessage)
			console.log('visual state changed!')
		} else {
			isInitialRender.current = false
		}
	}, [isVisualDisabled, debouncedVisualColor])

	webSocket?.on('pauseState', (isPaused: boolean) => {
		if (isPaused) {
			// set the current state of the toggle in session storage so that it can return on unpause
			setSessionStorage(isVisualDisabled)
			setIsVisualDisabled(isPaused)
		} else {
			setIsVisualDisabled(sessionStorage)
		}
	})

	return (
		<ControlPanel
			name={VisualDefinitionKey}
			isToggleSelected={!isVisualDisabled}
			onIsToggledChanged={handleVisualIsToggledChange}
			settings={[
				<SteppedSlider
					name="Visual Color"
					aria-label="Visual Color"
					value={visualColorOptionIndex}
					options={defaultVisualColorOptions}
					onChange={(value) => handleVisualColorChange(defaultVisualColorOptions, value)}
					isDisabled={isVisualDisabled}
				/>,
			]}
		/>
	)
}
