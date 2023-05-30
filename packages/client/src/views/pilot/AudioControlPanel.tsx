import { MutableRefObject, useEffect, useState } from 'react'
import { Socket } from 'socket.io-client'
import ControlPanel from '~/components/pilot/ControlPanel'
import SmoothSlider from '~/components/pilot/SmoothSlider'
import { AudioDefinition, AudioKey, AudioKeyDefinition, defaultAudioDefinition } from '@definitions/stimuli/audio'
import { MessageDefinition, StimuliPayloadDefinition } from '@definitions/webSocketsApi/message'
import { useDebounce } from 'usehooks-ts'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
	roomId: string | undefined
}

export default function AudioControlPanel(props: Props) {
	const [isDisabled, setIsDisabled] = useState<boolean>(true)
	const [volume, setVolume] = useState<number>(defaultAudioDefinition.volume)
	const debouncedVolume = useDebounce(volume, 400)

	// when any 'settings' are changed
	useEffect(() => {
		// prevent this useEffect from being run on page load
		if (!props.isInitialRender.current) {
			// construct the 'payload' portion independently of the websockets "request"
			// in order to set the stimuli definition in a strongly-typed way
			const payload: AudioDefinition = {
				...defaultAudioDefinition,
				isDisabled: isDisabled,
				volume: debouncedVolume,
			}
			// construct a websockets "request"
			const webSocketMessage: MessageDefinition = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
				payload: payload,
			}
			// send the websockets "request" to the server
			props.webSocket?.emit(AudioDefinitionKey, webSocketMessage)
		} else {
			props.isInitialRender.current = false
		}
	}, [isDisabled, debouncedVolume])

	// handle toggled (on/off)
	function handleIsToggledChange(isSelected: boolean) {
		setIsDisabled(!isSelected)
	}

	// handle volume
	function handleVolumeChange(value: number) {
		setVolume(value)
	}

	return (
		<div>
			<ControlPanel
				name={'AUDIO'}
				isToggleSelected={!isDisabled}
				onIsToggledChanged={handleIsToggledChange}
				settings={[
					<SmoothSlider
						name="volume"
						aria-label="volume"
						value={volume}
						onChange={(value) => handleVolumeChange(value)}
						isDisabled={isDisabled}
					/>,
				]}
			/>
		</div>
	)
}
