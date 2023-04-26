import { useEffect, useRef, useState, MutableRefObject } from 'react'
import { Socket } from 'socket.io-client'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { SpeedDefinitionKey, SpeedDefinition, defaultSpeedDefinition } from '@definitions/stimuli/speed'
import SmoothSlider from '~/components/pilot/SmoothSlider'
import { useDebounce } from 'use-debounce'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
	room: string | null
}

export default function SpeedSlider(props: Props) {
	const { isInitialRender, webSocket, room } = props

	const [speed, setSpeed] = useState<number>(defaultSpeedDefinition.speed)
	const [debouncedSpeed] = useDebounce<number>(speed, 200)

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
					speed: debouncedSpeed,
				} as SpeedDefinition,
			}
			webSocket?.emit(SpeedDefinitionKey, speedWebSocketMessage)
		} else {
			isInitialRender.current = false
		}
	}, [debouncedSpeed])

	return (
		<SmoothSlider
			name="Speed"
			aria-label="Speed"
			value={speed}
			onChange={(value) => handleSpeedChange(value)}
		/>
	)
}
