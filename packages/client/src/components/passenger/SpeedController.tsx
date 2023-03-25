import { useState, useRef, useEffect } from 'react'
import { Socket } from 'socket.io-client'
import { defaultSpeedDefinition, SpeedDefinition, SpeedDefinitionKey } from '@definitions/stimuli/speed'
import { MessageDefinition } from '@definitions/webSocketsApi/message'

interface Props {
	webSocket: Socket | null
}

export default function getSpeed(props: Props) {
	let isInitialRender = useRef(true)

	const [speed, setSpeed] = useState<number | null>(defaultSpeedDefinition.speed)
	const [speedOptions, setSpeedOptions] = useState<SpeedDefinition | null>(null)

	props.webSocket?.on(SpeedDefinitionKey, (message: MessageDefinition) => {
		setSpeedOptions(message.payload as SpeedDefinition)
	})

	useEffect(() => {
		if (!isInitialRender.current) {
			if (speedOptions !== null) {
				setSpeed(speedOptions.speed)
			} else {
				console.error('speed options variable is null')
			}
		} else {
			isInitialRender.current = false
		}
	}, [speedOptions])

	return speed
}
