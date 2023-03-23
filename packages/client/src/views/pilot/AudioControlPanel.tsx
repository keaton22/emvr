import { ChangeEvent, MutableRefObject, useEffect, useState } from 'react'
import { Socket } from 'socket.io-client'
import ControlPanel from '~/components/pilot/ControlPanel'
import SmoothSlider from '~/components/pilot/SmoothSlider'
import { AudioDefinition, AudioDefinitionKey, defaultAudioDefinition } from '@definitions/stimuli/audio'
import { MessageDefinition } from '@definitions/webSocketsApi/message'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
}

export default function AudioControlPanel(props: Props) {
	const [isToggled, setIsToggled] = useState<boolean>(false)
	const [speed, setSpeed] = useState<number>(defaultAudioDefinition.speed)
	const [volume, setVolume] = useState<number>(defaultAudioDefinition.volume)

	// when any 'settings' are changed
	useEffect(() => {
		// prevent this useEffect from being run on page load
		if (!props.isInitialRender.current) {
			// construct a websockets "request"
			const webSocketMessage: MessageDefinition = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
				payload: {
					...defaultAudioDefinition,
					isEnabled: isToggled,
					speed: speed,
					volume: volume,
				} as AudioDefinition,
			}
			// send the websockets "request" to the server
			props.webSocket?.emit(AudioDefinitionKey, webSocketMessage)
		} else {
			props.isInitialRender.current = false
		}
	}, [isToggled, speed, volume])

	// handle toggled (on/off)
	function handleIsToggledChange(event: ChangeEvent<HTMLInputElement>) {
		setIsToggled(event.target.checked)
	}

	// handle speed
	function handleSpeedChange(event: ChangeEvent<HTMLInputElement>) {
		// convert speed from a string to a number
		const speedAsNumber = parseFloat(event.target.value)
		setSpeed(speedAsNumber)
	}

	// handle volume
	function handleVolumeChange(event: ChangeEvent<HTMLInputElement>) {
		const volumeAsNumber = parseFloat(event.target.value)
		setVolume(volumeAsNumber)
	}

	return (
		<div className="w-80">
			<ControlPanel
				name={'Audio'}
				isToggled={isToggled}
				onIsToggledChanged={handleIsToggledChange}
				settings={[
					<SmoothSlider
						key="speed"
						name="speed"
						isEnabled={isToggled}
						onChange={handleSpeedChange}
						value={speed}
					/>,
					<SmoothSlider
						key="volume"
						name="volume"
						isEnabled={isToggled}
						onChange={handleVolumeChange}
						value={volume}
					/>,
				]}
			/>
		</div>
	)
}
