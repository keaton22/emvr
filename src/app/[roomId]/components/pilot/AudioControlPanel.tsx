'use client'
import { useEffect, useState, MutableRefObject, SetStateAction, Dispatch } from 'react'
import { AudioKey, AudioKeyDefinition, defaultAudioDefinition } from '~/definitions/stimuli/audio'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { useDebounce } from 'usehooks-ts'
import ControlPanel from '~/app/[roomId]/components/pilot/ControlPanel'
import SmoothSlider from '~/components/stimuli/SmoothSlider'
import PrivateChannel from 'pusher-js/types/src/core/channels/private_channel'

interface Props {
	roomId: string | undefined
	isPaused: boolean
	isDisabled: boolean
	setIsDisabled: Dispatch<SetStateAction<boolean>>
	isInitialRender: MutableRefObject<boolean>
	pusherConnectionChannel: PrivateChannel
}

export default function AudioControlPanel(props: Props) {
	const [volume, setVolume] = useState<number>(defaultAudioDefinition.volume)
	const debouncedVolume = useDebounce(volume, 400)

	// handle toggled (on/off)
	function handleIsToggledChange(isSelected: boolean) {
		props.setIsDisabled(!isSelected)
	}

	// handle volume
	function handleVolumeChange(value: number) {
		setVolume(value)
	}

	// when any 'settings' are changed
	useEffect(() => {
		// update the 'initial render' state ref
		if (props.isInitialRender.current) {
			props.isInitialRender.current = false
		}
		// if the room is invalid
		else if (props.roomId === undefined) {
			console.error("the roomId is invalid (it is currently 'undefined' but needs to be a string)!")
		}
		// if all is good
		else {
			console.log('audio settings updated!')
			// create a pusher message to send to the passenger whenever the settings are changed
			const pusherMessage: MessageDefinition<AudioKeyDefinition> = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
				payload: {
					stimuliKey: AudioKey,
					roomId: props.roomId,
					data: {
						...defaultAudioDefinition,
						isDisabled: props.isDisabled,
						volume: debouncedVolume,
					},
				},
			}
			// trigger an 'audio' message to any clients listening on this 'connection' channel
			const pusherChannel = `client-${pusherMessage.payload.stimuliKey}`
			props.pusherConnectionChannel.trigger(pusherChannel, pusherMessage)
		}
	}, [props.isDisabled, debouncedVolume, props.pusherConnectionChannel, props.roomId, props.isInitialRender])

	return (
		<ControlPanel
			name={'AUDIO'}
			isToggleSelected={!props.isDisabled}
			isTogglePaused={props.isPaused}
			onIsToggledChanged={handleIsToggledChange}
			settings={[
				<SmoothSlider
					name="volume"
					key={'VOLUME'}
					aria-label="volume"
					value={volume}
					onChange={(value) => handleVolumeChange(value)}
					isDisabled={props.isDisabled}
				/>,
			]}
		/>
	)
}
