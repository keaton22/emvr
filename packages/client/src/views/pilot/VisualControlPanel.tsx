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
    room: number | null
}

export default function VisualControlPanel(props: Props) {
	const { isInitialRender, webSocket, room } = props

	const [isVisualToggled, setIsVisualToggled] = useState<boolean>(false)
	const [visualColor, setVisualColor] = useState<ColorOptionsDefinition>(defaultVisualColorOptions[2])

	function handleVisualIsToggledChange(event: ChangeEvent<HTMLInputElement>) {
		setIsVisualToggled(event.target.checked)
	}

	function handleVisualColorChange(event: ChangeEvent<HTMLInputElement>) {
		setVisualColor(event.target.value as ColorOptionsDefinition)
	}

	const visualSettings: JSX.Element[] = [
		<SteppedSlider
			key="color"
			name="color"
			isEnabled={isVisualToggled}
			onChange={handleVisualColorChange}
			value={visualColor}
			options={defaultVisualColorOptions}
		/>,
	]

	useEffect(() => {
		if (!isInitialRender.current) {
			const visualWebSocketMessage: MessageDefinition = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
                room: room,
				payload: {
					...defaultVisualDefinition,
					isEnabled: isVisualToggled,
					color: visualColor,
				} as VisualDefinition,
			}
			webSocket?.emit(VisualDefinitionKey, visualWebSocketMessage)
			console.log('visual state changed!')
		} else {
			isInitialRender.current = false
		}
	}, [isVisualToggled, visualColor])

	return (
		<ControlPanel
			name={VisualDefinitionKey}
			isToggled={isVisualToggled}
			onIsToggledChanged={handleVisualIsToggledChange}
			settings={visualSettings}
		/>
	)
}
