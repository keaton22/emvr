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
			// if the roomId is not valid
			if (props.roomId === undefined) {
				console.error("The roomId is invalid (it is currently 'undefined' but needs to be a string)!")
			}
			// if the roomId is valid
			else {
				const speedWebSocketMessage: MessageDefinition<SpeedKeyDefinition> = {
					sender: 'PILOT',
					recipient: 'SERVER',
					action: 'REQUEST',
					payload: {
						roomId: props.roomId,
						data: {
							isDisabled: defaultSpeedDefinition.isDisabled,
							speed: debouncedSpeed,
						} satisfies SpeedDefinition,
					} satisfies StimuliPayloadDefinition<SpeedKeyDefinition>,
				}
				props.webSocket?.emit(SpeedKey, speedWebSocketMessage)
			}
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
