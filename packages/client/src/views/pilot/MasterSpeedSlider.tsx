import { useEffect, useRef, useState, ChangeEvent, MutableRefObject } from 'react'
import { Socket } from 'socket.io-client'
import { StimuliDefinition } from '@definitions/stimuli/_stimuli'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { SpeedDefinitionKey, SpeedDefinition, defaultSpeedDefinition } from '@definitions/stimuli/speed'
import SmoothSlider from '~/components/pilot/SmoothSlider'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
}

export default function MasterSpeedSlider(props: Props) {
	let isInitialRender = useRef(true)
	const [speed, setSpeed] = useState<number>(defaultSpeedDefinition.speed)

	function handleSpeedChange(event: ChangeEvent<HTMLInputElement>) {
		const speedAsNumber = Number(event.target.value)
		setSpeed(speedAsNumber)
	}

	useEffect(() => {
		if (!isInitialRender.current) {
			const speedWebSocketMessage: MessageDefinition = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
				payload: {
					isEnabled: true,
					speed: speed,
				} as SpeedDefinition,
			}
			props.webSocket?.emit(SpeedDefinitionKey, speedWebSocketMessage)
			console.log('speed state changed!')
		} else {
			isInitialRender.current = false
		}
	}, [speed])

	return (
		<SmoothSlider
			key="speed"
			name="speed"
			value={speed}
			onChange={handleSpeedChange}
		/>
	)
}
