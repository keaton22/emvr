import { useEffect, useRef, useState, MutableRefObject } from 'react'
import { Socket } from 'socket.io-client'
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

	function handleSpeedChange(value: number) {
		setSpeed(value)
	}

	useEffect(() => {
		if (!isInitialRender.current) {
			const speedWebSocketMessage: MessageDefinition = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
                room: room,
				payload: {
					isDisabled: defaultSpeedDefinition.isDisabled,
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
			name="Speed"
			aria-label="Speed"
			value={speed}
			onChange={(value) => handleSpeedChange(value)}
		/>
	)
}
