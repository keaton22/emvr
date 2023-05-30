import { useEffect, useRef, useState, MutableRefObject } from 'react'
import { Socket } from 'socket.io-client'
import { MessageDefinition, StimuliPayloadDefinition } from '@definitions/webSocketsApi/message'
import { SpeedKey, SpeedDefinition, defaultSpeedDefinition, SpeedKeyDefinition } from '@definitions/stimuli/speed'
import SmoothSlider from '~/components/pilot/SmoothSlider'
import { useDebounce } from 'usehooks-ts'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
	roomId: string | undefined
}

export default function SpeedSlider(props: Props) {
	let isInitialRender = useRef(true)
	const [speed, setSpeed] = useState<number>(defaultSpeedDefinition.speed)
	const debouncedSpeed = useDebounce(speed, 200)

	function handleSpeedChange(value: number) {
		setSpeed(value)
	}

	useEffect(() => {
		if (!isInitialRender.current) {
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
