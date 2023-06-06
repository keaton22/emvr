'use client'
import { MutableRefObject, useEffect, useState } from 'react'
import { Socket } from 'socket.io-client'
// import ControlPanel from '~/components/pilot/ControlPanel'
// import SmoothSlider from '~/components/pilot/SmoothSlider'
import { AudioKey, AudioKeyDefinition, AudioDefinition, defaultAudioDefinition } from '~/definitions/stimuli/audio'
import { MessageDefinition } from '~/definitions/webSocketsApi/message'
import { useDebounce } from 'usehooks-ts'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	roomId: string | undefined
}

export default function AudioControlPanel(props: Props) {
	const [isDisabled, setIsDisabled] = useState<boolean>(true)
	const [volume, setVolume] = useState<number>(defaultAudioDefinition.volume)
	const debouncedVolume = useDebounce(volume, 400)

    // handle toggled (on/off)
    function handleIsToggledChange(isSelected: boolean) {
        setIsDisabled(!isSelected)
    }

    // handle volume
    function handleVolumeChange(value: number) {
        setVolume(value)
    }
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
                audioStimuliHandler(isDisabled, debouncedVolume)
			}
		} else {
			props.isInitialRender.current = false
		}
	}, [isDisabled, debouncedVolume])

    async function audioStimuliHandler(isDisabled: boolean, debouncedVolume: number) {
		const audioPusherMessage: MessageDefinition<AudioKeyDefinition> = {
			sender: 'PILOT',
			recipient: 'SERVER',
			action: 'REQUEST',
			stimuliKey: AudioKey,
			payload: {
				roomId: props.roomId!,
				data: {
					...defaultAudioDefinition,
					isDisabled: isDisabled,
					volume: debouncedVolume,
				},
			},
		}

        await fetch('/api/pusher/stimuli', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(audioPusherMessage),
		})
			.then((response) => response.json())
			.then((data) => {
				console.log('successful POST request for audio state change', data)
			})
			.catch((error) => {
				console.error('Error in POST request', error)
			})

    }


	return (
		<div className="flex flex-col items-center gap-4">
			<h4>Audio Control Panel</h4>
			<button onClick={(e) => setIsDisabled(false)}>Audio Toggle</button>
			<button onClick={(e) => setVolume(0.6)}>Audio Volume</button>
		</div>

		// <div>
		// 	<ControlPanel
		// 		name={'AUDIO'}
		// 		isToggleSelected={!isDisabled}
		// 		onIsToggledChanged={handleIsToggledChange}
		// 		settings={[
		// 			<SmoothSlider
		// 				name="volume"
		// 				aria-label="volume"
		// 				value={volume}
		// 				onChange={(value) => handleVolumeChange(value)}
		// 				isDisabled={isDisabled}
		// 			/>,
		// 		]}
		// 	/>
		// </div>
	)
}
