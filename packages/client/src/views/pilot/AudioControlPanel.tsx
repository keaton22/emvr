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
			// if the roomId is not valid
			if (props.roomId === undefined) {
				console.error("The roomId is invalid (it is currently 'undefined' but needs to be a string)!")
			}
			// if the roomId is valid
			else {
				// construct a websockets "request"
				const webSocketMessage: MessageDefinition<AudioKeyDefinition> = {
					sender: 'PILOT',
					recipient: 'SERVER',
					action: 'REQUEST',
					payload: {
						roomId: props.roomId,
						data: {
							...defaultAudioDefinition,
							isDisabled: isDisabled,
							volume: debouncedVolume,
						} satisfies AudioDefinition,
					} satisfies StimuliPayloadDefinition<AudioKeyDefinition>,
				}
				// send the websockets "request" to the server
				props.webSocket?.emit(AudioKey, webSocketMessage)
			}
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
