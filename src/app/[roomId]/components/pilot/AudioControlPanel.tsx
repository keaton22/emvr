'use client'
import { useEffect, useState, MutableRefObject } from 'react'
import { AudioKey, AudioKeyDefinition, defaultAudioDefinition } from '~/definitions/stimuli/audio'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { useDebounce } from 'usehooks-ts'
import { stimuliHandler } from '~/utils'
import ControlPanel from '~/app/[roomId]/components/pilot/ControlPanel'
import SmoothSlider from '~/components/stimuli/SmoothSlider'

interface Props {
	roomId: string | undefined
	isConnected: boolean
    isPaused: boolean
    isInitialRender: MutableRefObject<boolean>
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
		if (!props.isInitialRender.current) {
			if (props.roomId === undefined) {
				throw new Error(`the roomId is invalid (it is currently 'undefined' but needs to be a string)!`)
			}
			// if the connection to the room is not established
			if (!props.isConnected) {
                throw new Error(`client is not connected to the room yet`)
			} 
            // otherwise, create a pusher message to send to the passenger whenever the settings are changed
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
                console.error(`error in sending stimuli message`, error)
            })
		} else {
			props.isInitialRender.current = false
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
