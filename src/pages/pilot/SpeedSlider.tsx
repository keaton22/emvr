import { useEffect, useRef, useState, MutableRefObject } from 'react'
import { Socket } from 'socket.io-client'
import { MessageDefinition } from '~/definitions/webSocketsApi/message'
import { SpeedKey, defaultSpeedDefinition, SpeedKeyDefinition } from '~/definitions/stimuli/speed'
// import SmoothSlider from '~/components/pilot/SmoothSlider'
import { useDebounce } from 'usehooks-ts'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	roomId: string | undefined
}

export default function SpeedSlider(props: Props) {
	const [speed, setSpeed] = useState<number>(defaultSpeedDefinition.speed)
	const debouncedSpeed = useDebounce(speed, 200)

	function handleSpeedChange(value: number) {
		setSpeed(value)
	}

	useEffect(() => {
		!props.isInitialRender.current
			? // if the roomId is not valid
			  props.roomId === undefined
				? // throw an error
				  console.error("The roomId is invalid (it is currently 'undefined' but needs to be a string)!")
				: // ELSE trigger the function to send a POST request to Pusher
				  speedStimuliHandler(debouncedSpeed)
			: (props.isInitialRender.current = false)
	}, [debouncedSpeed])

    async function speedStimuliHandler(
		debouncedSpeed: number,
	) {
		const speedPusherMessage: MessageDefinition<SpeedKeyDefinition> = {
			sender: 'PILOT',
			recipient: 'SERVER',
			action: 'REQUEST',
			stimuliKey: SpeedKey,
			payload: {
				roomId: props.roomId!,
				data: {
					...defaultSpeedDefinition,
					isDisabled: defaultSpeedDefinition.isDisabled,
					speed: debouncedSpeed,
				},
			},
		}
		await fetch('/api/pusher/stimuli', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(speedPusherMessage),
		})
			.then((response) => response.json())
			.then((data) => {
				console.log('successful POST request for speed state change', data)
			})
			.catch((error) => {
				console.error('Error in POST request', error)
			})
	}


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