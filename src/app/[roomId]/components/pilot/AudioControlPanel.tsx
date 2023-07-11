'use client'
import { useEffect, useState, useRef } from 'react'
import { AudioKey, AudioKeyDefinition, AudioDefinition, defaultAudioDefinition } from '~/definitions/stimuli/audio'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { useDebounce } from 'usehooks-ts'
import { stimuliHandler } from '~/utils/stimuli'
import ControlPanel from '~/app/[roomId]/components/pilot/ControlPanel'
import SmoothSlider from '~/components-oe/SmoothSlider'

interface Props {
	roomId: string | undefined
	isConnected: boolean
    isPaused: boolean
}

export default function AudioControlPanel(props: Props) {
	const isInitialRender = useRef(true)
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
				// if the connection to the room is established
				if (props.isConnected) {
					const audioPusherMessage: MessageDefinition<AudioKeyDefinition> = {
						sender: 'PILOT',
						recipient: 'SERVER',
						action: 'REQUEST',
						payload: {
							stimuliKey: AudioKey,
							roomId: props.roomId,
							data: {
								...defaultAudioDefinition,
								isDisabled: isDisabled,
								volume: debouncedVolume,
							},
						},
					}
					// call the stimuliHandler in the `actions` directory to make a POST request
					stimuliHandler(audioPusherMessage).catch((error) => {
						console.error(`error in sending stimuli message: ${error}`)
					})
				} else {
					console.error('client isnt connected to the room yet')
				}
			}
		} else {
			isInitialRender.current = false
		}
	}, [isDisabled, debouncedVolume, props.isConnected, props.roomId])

	return (
		<div>
			<ControlPanel
				name={'AUDIO'}
				isToggleSelected={!isDisabled}
                isTogglePaused={props.isPaused}
				onIsToggledChanged={handleIsToggledChange}
				settings={[
					<SmoothSlider
						name="volume"
                        key={'VOLUME'}
						aria-label="volume"
						value={volume}
						onChange={(value) => handleVolumeChange(value)}
						isDisabled={isDisabled || props.isPaused}
					/>,
				]}
			/>
		</div>
	)
}
