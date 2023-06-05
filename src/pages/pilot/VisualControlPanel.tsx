import { useRef } from 'react'
import { useEffect, useState } from 'react'
import {
	VisualKey,
	VisualKeyDefinition,
	defaultVisualDefinition,
	ColorOptionsDefinition,
	defaultVisualColorOptions,
} from '~/definitions/stimuli/visual'
import { StimuliKeyDefinition } from '~/definitions/stimuli/_stimuli'
import { MessageDefinition } from '~/definitions/webSocketsApi/message'
import { useDebounce } from 'usehooks-ts'
import { pusherClient } from '~/pages/lib/pusher'

interface Props {
	roomId: string | undefined
}

export default function VisualControlPanel(props: Props) {
	let isInitialRender = useRef(true)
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

		// * Update ts
		channel.bind('REQUEST', function (data: any) {
            const  incomingMessage  = JSON.stringify(data)
            // const { sender, recipient } = data
			// console.log('listening!', JSON.stringify(data))
            console.log('payload >>> ', data)
		})

		return () => {
			pusherClient.unsubscribe('visual')
			pusherClient.unbind('toggle' && 'color')
		}
	}, [])

	// whenever the Disabled and Color state is changed, send a POST request to update settings
	useEffect(() => {
		!isInitialRender.current
			? // if the roomId is not valid
			  props.roomId === undefined
				? // throw an error
				  console.error("The roomId is invalid (it is currently 'undefined' but needs to be a string)!")
				: // ELSE trigger the function to send a POST request to Pusher
				  visualStimuliHandler(isVisualDisabled, debouncedVisualColor)
			: (isInitialRender.current = false)
	}, [isVisualDisabled, debouncedVisualColor])

	async function visualStimuliHandler(isVisualDisabled: boolean, debouncedVisualColor: string) {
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
					// ! Remove the 'as' after implementation of correct component
					color: debouncedVisualColor as ColorOptionsDefinition,
				},
			},
		}

		await fetch('/api/pusher/stimuli', {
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
	)
}
