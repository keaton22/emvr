'use client'
import { MutableRefObject, useEffect, useState } from 'react'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { SpeedKey, defaultSpeedDefinition, SpeedKeyDefinition } from '~/definitions/stimuli/speed'
import { useDebounce } from 'usehooks-ts'
import SmoothSlider from '~/components/stimuli/SmoothSlider'
import { PauseIcon, UnpauseIcon } from '~/components/stimuli/PauseButton'
import PrivateChannel from 'pusher-js/types/src/core/channels/private_channel'

interface Props {
	roomId: string | undefined
	isInitialRender: MutableRefObject<boolean>
	pusherConnectionChannel: PrivateChannel
}

export default function SpeedControlPanel(props: Props) {
	const [speed, setSpeed] = useState<number>(defaultSpeedDefinition.speed)
	const [isPaused, setIsPaused] = useState<boolean>(defaultSpeedDefinition.isPaused)
	const debouncedSpeed = useDebounce(speed, 200)

	function handleSpeedChange(value: number) {
		setSpeed(value)
	}

	function handlePauseEvent() {
		setIsPaused((previousIsPaused) => {
			return !previousIsPaused
		})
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
						isPaused: isPaused,
						speed: debouncedSpeed,
					},
				},
			}
			// trigger a 'speed' message to any clients listening on this 'connection' channel
			const pusherChannel = `client-${pusherMessage.payload.stimuliKey}`
			props.pusherConnectionChannel.trigger(pusherChannel, pusherMessage)
		}
	}, [debouncedSpeed, isPaused, props.roomId, props.pusherConnectionChannel, props.isInitialRender])

	return (
		<div className="flex h-14 w-20 flex-col items-center justify-between font-poppins">
			<span className="">SPEED</span>
			<div className="grid w-80 grid-cols-6 flex-col items-center justify-between font-poppins">
				<div className="col-span-2 flex flex-col items-center justify-center gap-2">
					<button
						onClick={() => handlePauseEvent()}
						className="relative flex h-11 w-11 items-center justify-center rounded-full bg-emvr-gray-100 p-3 shadow-emvr-box-shadow hover:bg-gray-200"
					>
						{isPaused ? PauseIcon : UnpauseIcon}
					</button>
				</div>
				<div className="col-span-4 flex flex-col">
					<SmoothSlider
						name="speed"
						key={'SPEED'}
						aria-label="speed"
						value={speed}
						onChange={(value) => handleSpeedChange(value)}
					/>
				</div>
			</div>
		</div>
	)
}
