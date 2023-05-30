import {
	VisualKey,
	VisualDefinition,
	defaultVisualDefinition,
	ColorOptionsDefinition,
	defaultVisualColorOptions,
	VisualKeyDefinition,
} from '@definitions/stimuli/visual'
import { MessageDefinition, StimuliPayloadDefinition } from '@definitions/webSocketsApi/message'
import { useEffect, useRef, useState, MutableRefObject } from 'react'
import ControlPanel from '~/components/pilot/ControlPanel'
import SteppedSlider from '~/components/pilot/SteppedSlider'
import { Socket } from 'socket.io-client'
import { useDebounce } from 'usehooks-ts'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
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
	}

	function handleVisualColorChange(options: ColorOptionsDefinition[], value: number) {
		setVisualColorOptionIndex(value)
		const newVisualColorOption = options[value]
		setVisualColor(newVisualColorOption as ColorOptionsDefinition)
	}

	useEffect(() => {
		if (!isInitialRender.current) {
			// if the roomId is not valid
			if (props.roomId === undefined) {
				console.error("The roomId is invalid (it is currently 'undefined' but needs to be a string)!")
			}
			// if the roomId is valid
			else {
				const visualWebSocketMessage: MessageDefinition<VisualKeyDefinition> = {
					sender: 'PILOT',
					recipient: 'SERVER',
					action: 'REQUEST',
					payload: {
						roomId: props.roomId,
						data: {
							...defaultVisualDefinition,
							isDisabled: isVisualDisabled,
							color: debouncedVisualColor,
						} satisfies VisualDefinition,
					} satisfies StimuliPayloadDefinition<VisualKeyDefinition>,
				}
				props.webSocket?.emit(VisualKey, visualWebSocketMessage)
				console.log('visual state changed!')
			}
		} else {
			isInitialRender.current = false
		}
	}, [isVisualDisabled, debouncedVisualColor])

	return (
		<ControlPanel
			name={VisualKey}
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
