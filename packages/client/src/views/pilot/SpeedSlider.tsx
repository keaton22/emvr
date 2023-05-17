import { useEffect, useRef, useState, MutableRefObject } from 'react'
import { Socket } from 'socket.io-client'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { SpeedDefinitionKey, SpeedDefinition, defaultSpeedDefinition } from '@definitions/stimuli/speed'
import SmoothSlider from '~/components/pilot/SmoothSlider'
import { useDebounce } from 'usehooks-ts'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
    roomId?: string
    isPaused: boolean
}

export default function SpeedSlider(props: Props) {
	const [speed, setSpeed] = useState<number>(defaultSpeedDefinition.speed)
	const debouncedSpeed = useDebounce(speed, 200)

	function handleSpeedChange(value: number) {
		setSpeed(value)
	}

	useEffect(() => {
		if (!props.isInitialRender.current) {
			const speedWebSocketMessage: MessageDefinition = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
                roomId: props.roomId,
				payload: {
					isDisabled: defaultSpeedDefinition.isDisabled,
					speed: debouncedSpeed,
				} as SpeedDefinition,
			}
			props.webSocket?.emit(SpeedDefinitionKey, speedWebSocketMessage)
		} else {
			props.isInitialRender.current = false
		}
	}, [debouncedSpeed])

	return (
		<SmoothSlider
			name="Speed"
			aria-label="Speed"
			value={speed}
			onChange={(value) => handleSpeedChange(value)}
            isDisabled={props.isPaused}
		/>
	)
}
