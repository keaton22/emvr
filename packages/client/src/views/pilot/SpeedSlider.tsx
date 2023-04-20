import { useEffect, useRef, useState, ChangeEvent, MutableRefObject } from 'react'
import { Socket } from 'socket.io-client'
import { StimuliDefinition } from '@definitions/stimuli/_stimuli'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { SpeedDefinitionKey, SpeedDefinition, defaultSpeedDefinition } from '@definitions/stimuli/speed'
import SmoothSlider from '~/components/pilot/SmoothSlider'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
	room: number | null
}

export default function SpeedSlider(props: Props) {
	const { isInitialRender, webSocket, room } = props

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
                room: room,
				payload: {
					isEnabled: true,
					speed: speed,
				} as SpeedDefinition,
			}
			webSocket?.emit(SpeedDefinitionKey, speedWebSocketMessage)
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
