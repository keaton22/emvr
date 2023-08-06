'use client'
import { MutableRefObject, useEffect, useState } from 'react'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { SpeedKey, defaultSpeedDefinition, SpeedKeyDefinition } from '~/definitions/stimuli/speed'
import { useDebounce } from 'usehooks-ts'
import { stimuliHandler } from '~/utils'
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

	function handlePauseEvent(isPaused: boolean) {
		setIsPaused(!isPaused)
	}

	useEffect(() => {
		if (!props.isInitialRender.current) {
			// if the roomId is undefined, throw an error
			if (props.roomId === undefined) {
				throw new Error(`the roomId is invalid (it is currently 'undefined' but needs to be a string)!`)
			}
			// if the connection to the room is not established
			if (!props.isConnected) {
				throw new Error(`client is not connected to the room yet`)
			}
			const speedPusherMessage: MessageDefinition<SpeedKeyDefinition> = {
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
			stimuliHandler(speedPusherMessage).catch((error) => {
				console.error(`error in sending stimuli message:`, error)
			})
		} else {
			props.isInitialRender.current = false
		}
	}, [debouncedSpeed, isPaused, props.roomId, props.isConnected, props.isInitialRender])

	return (
		<div className="flex h-14 w-20 flex-col items-center justify-between font-poppins">
			<span className="">SPEED</span>
			<div className="grid w-80 grid-cols-6 flex-col items-center justify-between font-poppins">
				<div className="col-span-2 flex flex-col items-center justify-center gap-2">
					<button
						onClick={() => handlePauseEvent(isPaused)}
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
