'use client'
import { useEffect, useRef, useState, MutableRefObject } from 'react'
import { MessageDefinition } from '~/definitions/webSocketsApi/message'
import { SpeedKey, defaultSpeedDefinition, SpeedKeyDefinition } from '~/definitions/stimuli/speed'
// import SmoothSlider from '~/components/pilot/SmoothSlider'
import { useDebounce } from 'usehooks-ts'

interface Props {
	roomId: string | undefined
}

async function speedStimuliHandler(roomId: string, debouncedSpeed: number) {
	const speedPusherMessage: MessageDefinition<SpeedKeyDefinition> = {
		sender: 'PILOT',
		recipient: 'SERVER',
		action: 'REQUEST',
		payload: {
			stimuliKey: SpeedKey,
			roomId: roomId,
			data: {
				...defaultSpeedDefinition,
				isDisabled: defaultSpeedDefinition.isDisabled,
				speed: debouncedSpeed,
			},
		},
	}
	try {
		const response = await fetch('/api/pusher/stimuli', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(speedPusherMessage),
		})
		const message = await response.json()
		console.log(message)
	} catch {
		console.error('Error in POST request to update speed stimuli')
	}
}

export default function SpeedSlider(props: Props) {
	let isInitialRender = useRef(true)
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
                console.log('deb speed', debouncedSpeed)
				speedStimuliHandler(props.roomId, debouncedSpeed)
			}
		} else {
			isInitialRender.current = false
		}
	}, [debouncedSpeed])

	return (
		<div className="flex flex-col items-center gap-4">
			<h4>Speed Slider</h4>
			<button onClick={(e) => handleSpeedChange(0.7)}>Speed</button>
		</div>

		// <SmoothSlider
		// 	name="Speed"
		// 	aria-label="Speed"
		// 	value={speed}
		// 	onChange={(value) => handleSpeedChange(value)}
		// />
	)
}
