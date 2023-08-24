'use client'
import { Dispatch, MutableRefObject, SetStateAction, useEffect, useState } from 'react'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { SpeedKey, defaultSpeedDefinition, SpeedKeyDefinition } from '~/definitions/stimuli/speed'
import { useDebounce } from 'usehooks-ts'
import SmoothSlider from '~/components/stimuli/SmoothSlider'
import PrivateChannel from 'pusher-js/types/src/core/channels/private_channel'
import Button from '~/components/Button'
import { PauseIcon, PlayIcon } from '~/components/stimuli/PlayPauseIcons'

interface Props {
	roomId: string | undefined
	isPaused: boolean
	setIsPaused: Dispatch<SetStateAction<boolean>>
	isInitialRender: MutableRefObject<boolean>
	pusherConnectionChannel: PrivateChannel
	isEveryStimuliDisabled: boolean
}

export default function SpeedControlPanel(props: Props) {
	const [speed, setSpeed] = useState<number>(defaultSpeedDefinition.speed)
	const debouncedSpeed = useDebounce(speed, 200)

	function handleSpeedChange(value: number) {
		setSpeed(value)
	}

	function handlePauseEvent() {
		// only allow changes to the the play / pause state if at least one 'stimuli' is turned on
		if (!props.isEveryStimuliDisabled) {
			props.setIsPaused((previousIsPaused) => {
				return !previousIsPaused
			})
		}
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
			console.log('speed settings updated!')
			// create a pusher message to send to the passenger whenever the settings are changed
			const pusherMessage: MessageDefinition<SpeedKeyDefinition> = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
				payload: {
					stimuliKey: SpeedKey,
					roomId: props.roomId,
					data: {
						...defaultSpeedDefinition,
						isDisabled: defaultSpeedDefinition.isDisabled,
						isPaused: props.isPaused,
						speed: debouncedSpeed,
					},
				},
			}
			// trigger a 'speed' message to any clients listening on this 'connection' channel
			const pusherChannel = `client-${pusherMessage.payload.stimuliKey}`
			props.pusherConnectionChannel.trigger(pusherChannel, pusherMessage)
		}
	}, [debouncedSpeed, props.isPaused, props.roomId, props.pusherConnectionChannel, props.isInitialRender])

	return (
		<div className="ml-auto mr-auto flex w-full max-w-4xl items-end justify-between gap-[38px] font-poppins text-emvr-gray-400 md:col-span-full">
			<div className="ml-4">
				{/* start Play / Pause button */}
				<Button
					element="button"
					intent="icon"
					size="none"
					isDisabled={props.isEveryStimuliDisabled}
					onPress={() => handlePauseEvent()}
				>
					{props.isPaused ? PlayIcon : PauseIcon}
				</Button>
				{/* end Play / Pause button */}
			</div>
			<div className="flex-grow">
				<div className="text-sm font-semibold uppercase tracking-[1.5px]">speed</div>
				<div className="mb-4 h-[3px] w-full bg-white"></div>
				<SmoothSlider
					name="speed"
					key={'SPEED'}
					aria-label="speed"
					value={speed}
					onChange={(value) => handleSpeedChange(value)}
					isDisabled={props.isPaused}
				/>
			</div>
		</div>
	)
}
