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
import SmoothSlider from '~/components/pilot/SmoothSlider'
import SteppedSlider from '~/components/pilot/SteppedSlider'
import { Socket } from 'socket.io-client'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
}

export default function VisualControlPanel(props: Props) {
	let isInitialRender = useRef(true)

	const [isVisualToggled, setIsVisualToggled] = useState<boolean>(false)
	const [visualSpeed, setVisualSpeed] = useState<number>(defaultVisualDefinition.speed)
	const [visualColor, setVisualColor] = useState<ColorOptionsDefinition>(defaultVisualColorOptions[2])

	function handleVisualIsToggledChange(event: ChangeEvent<HTMLInputElement>) {
		setIsVisualToggled(event.target.checked)
	}

	function handleVisualSpeedChange(event: ChangeEvent<HTMLInputElement>) {
		const visualSpeedAsNumber = Number(event.target.value)
		setVisualSpeed(visualSpeedAsNumber)
	}

	function handleVisualColorChange(event: ChangeEvent<HTMLInputElement>) {
		setVisualColor(event.target.value as ColorOptionsDefinition)
	}

	const visualSettings: JSX.Element[] = [
		<SmoothSlider
			key="speed"
			name="speed"
			isEnabled={isVisualToggled}
			onChange={handleVisualSpeedChange}
			value={visualSpeed}
		/>,
		<SteppedSlider
			key="color"
			name="color"
			isEnabled={isVisualToggled}
			onChange={handleVisualColorChange}
			value={visualColor}
			options={defaultVisualColorOptions}
		/>,
	]

	// when visual settings are changed
	useEffect(() => {
		if (!isInitialRender.current) {
			const visualWebSocketMessage: MessageDefinition = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
				payload: {
					...defaultVisualDefinition,
					isEnabled: isVisualToggled,
					speed: visualSpeed,
					color: visualColor,
				} as VisualDefinition,
			}
			props.webSocket?.emit(VisualDefinitionKey, visualWebSocketMessage)
			console.log('visual state changed!')
		} else {
			isInitialRender.current = false
		}
	}, [isVisualToggled, visualSpeed, visualColor])

	return (
		<ControlPanel
			name={VisualDefinitionKey}
			isToggled={isVisualToggled}
			onIsToggledChanged={handleVisualIsToggledChange}
			settings={visualSettings}
		/>
	)
}
