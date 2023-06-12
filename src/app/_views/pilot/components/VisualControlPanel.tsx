'use client'
import { useEffect, useState, MutableRefObject } from 'react'
import {
	VisualKey,
	VisualKeyDefinition,
	defaultVisualDefinition,
	ColorOptionsDefinition,
	defaultVisualColorOptions,
} from '~/definitions/stimuli/visual'
import { MessageDefinition } from '~/definitions/webSocketsApi/message'
import { useDebounce } from 'usehooks-ts'
import { pusherClient } from '~/lib/pusher'
import  stimuliHandler from '~/utils/stimuli'

// async function getConnectionProps() {
//     const res = await fetch('~/api/connection')
//     .then((response) => response.json())
//     .then((data) => {
//         console.log('response >>', data)
//     })
// }

interface Props {
	isInitialRender: MutableRefObject<boolean>
	roomId: string | undefined
}

export default function VisualControlPanel(props: Props) {
	// in the array of default colors, find the index of the item (color) in that array that matches the 'default (selected) color' (i.e. the defaultVisualDefinition.color)
	const defaultVisualColorOptionIndex = defaultVisualColorOptions.indexOf(defaultVisualDefinition.color)
	const [isVisualDisabled, setIsVisualDisabled] = useState<boolean>(true)
	// make a state variable to track the index of the selected color (we will need this when working with the SteppedSlider)
	const [visualColorOptionIndex, setVisualColorOptionIndex] = useState<number>(defaultVisualColorOptionIndex)
	const [visualColor, setVisualColor] = useState<ColorOptionsDefinition>(defaultVisualDefinition.color)
	const debouncedVisualColor = useDebounce(visualColor, 400)

	function handleVisualIsToggledChange(isSelected: boolean) {
		setIsVisualDisabled(!isSelected)
		console.log('is visual disabled?', isVisualDisabled)
	}

	function handleVisualColorChange(options: ColorOptionsDefinition[], value: number) {
		setVisualColorOptionIndex(value)
		const newVisualColorOption = options[value]
		setVisualColor(newVisualColorOption as ColorOptionsDefinition)
	}

	// ! For testing purposes - this should go to the Passenger
	useEffect(() => {
		const channel = pusherClient.subscribe(VisualKey)

        // pusherClient.connection.bind('state_change', function(states: any) {
        //     const prevState = states.previous
        //     const currState = states.current

        //     console.log(prevState, currState)
        // })

		// * Update ts
		channel.bind('REQUEST', function (data: any) {
			const incomingMessage = JSON.stringify(data)
			console.log('payload >>> ', incomingMessage)
		})

		return () => {
			pusherClient.unsubscribe(VisualKey)
			pusherClient.unbind('REQUEST')
		}
	}, [])

	// when visual settings are changed
	useEffect(() => {
		!props.isInitialRender.current
			? // if the roomId is not valid
			  props.roomId === undefined
				? // throw an error
				  console.error("The roomId is invalid (it is currently 'undefined' but needs to be a string)!")
				: // ELSE trigger the function to send a POST request to Pusher
				  visualStimuliHandler(isVisualDisabled, debouncedVisualColor)
			: (props.isInitialRender.current = false)
	}, [isVisualDisabled, debouncedVisualColor])

	async function visualStimuliHandler(isVisualDisabled: boolean, debouncedVisualColor: ColorOptionsDefinition) {
		const visualPusherMessage: MessageDefinition<VisualKeyDefinition> = {
			sender: 'PILOT',
			recipient: 'SERVER',
			action: 'REQUEST',
			stimuliKey: VisualKey,
			payload: {
				roomId: props.roomId!,
				data: {
					...defaultVisualDefinition,
					isDisabled: isVisualDisabled,
					color: debouncedVisualColor,
				},
			},
		}

		await fetch('api/pusher/stimuli', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(visualPusherMessage),
		})
			.then((response) => response.json())
			.then((data) => {
				console.log('successful POST request for visual state change', data)
			})
			.catch((error) => {
				console.error('Error in POST request', error)
			})
	}

	return (
		<div className="flex flex-col items-center gap-4">
			<h4>Visual Control Panel</h4>
			<button onClick={(e) => setIsVisualDisabled(false)}>Visual Toggle</button>
			<button onClick={(e) => setVisualColor('FF0000')}>Visual Color</button>
		</div>

		//     <ControlPanel
		//     name={VisualKey}
		//     isToggleSelected={!isVisualDisabled}
		//     onIsToggledChanged={handleVisualIsToggledChange}
		//     settings={[
		//         <SteppedSlider
		//             name="Visual Color"
		//             aria-label="Visual Color"
		//             value={visualColorOptionIndex}
		//             options={defaultVisualColorOptions}
		//             onChange={(value) => handleVisualColorChange(defaultVisualColorOptions, value)}
		//             isDisabled={isVisualDisabled}
		//         />,
		//     ]}
		// />
	)
}
