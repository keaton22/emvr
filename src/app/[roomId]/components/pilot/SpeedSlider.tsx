'use client'
import { MutableRefObject, useEffect, useState } from 'react'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { SpeedKey, defaultSpeedDefinition, SpeedKeyDefinition } from '~/definitions/stimuli/speed'
import { useDebounce } from 'usehooks-ts'
import { stimuliHandler } from '~/utils'
import SmoothSlider from '~/components/stimuli/SmoothSlider'

interface Props {
	roomId: string | undefined
	isConnected: boolean
    isInitialRender: MutableRefObject<boolean>
}

export default function SpeedSlider(props: Props) {
	const [speed, setSpeed] = useState<number>(defaultSpeedDefinition.speed)
	const debouncedSpeed = useDebounce(speed, 200)

	function handleSpeedChange(value: number) {
		setSpeed(value)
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
	}, [debouncedSpeed, props.roomId, props.isConnected, props.isInitialRender])

	return (
		<div className="flex h-14 w-20 flex-col items-center justify-between font-poppins">
			<span className="normal-case">SPEED</span>
			<SmoothSlider
				name="speed"
				key={'SPEED'}
				aria-label="speed"
				value={speed}
				onChange={(value) => handleSpeedChange(value)}
			/>
		</div>
	)
}
