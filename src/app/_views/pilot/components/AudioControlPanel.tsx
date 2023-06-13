'use client'
import {useEffect, useState, useRef } from 'react'
// import ControlPanel from '~/components/pilot/ControlPanel'
// import SmoothSlider from '~/components/pilot/SmoothSlider'
import { AudioKey, AudioKeyDefinition, AudioDefinition, defaultAudioDefinition } from '~/definitions/stimuli/audio'
import { MessageDefinition } from '~/definitions/webSocketsApi/message'
import { useDebounce } from 'usehooks-ts'

interface Props {
	roomId: string | undefined
}

async function audioStimuliHandler(roomId: string, isDisabled: boolean, debouncedVolume: number) {
    const audioPusherMessage: MessageDefinition<AudioKeyDefinition> = {
        sender: 'PILOT',
        recipient: 'SERVER',
        action: 'REQUEST',
        payload: {
            stimuliKey: AudioKey,
            roomId: roomId,
            data: {
                ...defaultAudioDefinition,
                isDisabled: isDisabled,
                volume: debouncedVolume,
            },
        },
    }
	try {
		const response = await fetch('/api/pusher/stimuli', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(audioPusherMessage),
		})
		const message = await response.json()
		console.log(message)
	} catch {
		console.error('Error in POST request to update speed stimuli')
	}
}


export default function AudioControlPanel(props: Props) {
	let isInitialRender = useRef(true)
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
		if (!isInitialRender.current) {
			if (props.roomId === undefined) {
				console.error("The roomId is invalid (it is currently 'undefined' but needs to be a string)!")
			} else {
                audioStimuliHandler(props.roomId, isDisabled, debouncedVolume)
			}
		} else {
			isInitialRender.current = false
		}
	}, [isDisabled, debouncedVolume])

	return (
		<div className="flex flex-col items-center gap-4">
			<h4>Audio Control Panel</h4>
			<button onClick={() => setIsDisabled((e) => !e)}>Audio Toggle</button>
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
