'use client'
import { useEffect, useRef, useState, MutableRefObject } from 'react'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { SpeedKey, defaultSpeedDefinition, SpeedKeyDefinition } from '~/definitions/stimuli/speed'
import { useDebounce } from 'usehooks-ts'
import { stimuliHandler } from '~/utils/stimuli'
import SmoothSlider from '~/components-oe/SmoothSlider'
import ControlPanel from '~/app/[roomId]/components/pilot/ControlPanel'

interface Props {
	roomId: string | undefined
	isConnected: boolean
}

export default function SpeedSlider(props: Props) {
	const isInitialRender = useRef(true)
	const [speed, setSpeed] = useState<number>(defaultSpeedDefinition.speed)
	const debouncedSpeed = useDebounce(speed, 200)

	function handleSpeedChange(value: number) {
		setSpeed(value)
	}

	useEffect(() => {
		if (!isInitialRender.current) {
			if (props.roomId === undefined) {
				console.error("The roomId is invalid (it is currently 'undefined' but needs to be a string)!")
			} else {
				// if the connection to the room is established
				if (props.isConnected) {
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
						console.error(`error in sending stimuli message: ${error}`)
					})
				} else {
					console.error('client isnt connected to the room yet')
				}
			}
		} else {
			isInitialRender.current = false
		}
	}, [debouncedSpeed, props.roomId, props.isConnected])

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
