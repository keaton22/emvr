import { useRef } from 'react'
import { useEffect, useState } from 'react'
import {
	VisualKey,
	VisualDefinition,
	defaultVisualDefinition,
	ColorOptionsDefinition,
	defaultVisualColorOptions,
} from '~/definitions/stimuli/visual'
import { useDebounce } from 'usehooks-ts'
import { pusherClient } from '~/pages/lib/pusher'


export default function VisualControlPanel() {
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
		channel.bind('state change', function (data: Object) {
			console.log('listening!', JSON.stringify(data))
		})

		return () => {
			pusherClient.unsubscribe('visual')
			pusherClient.unbind('toggle' && 'color')
		}
	}, [])

    async function visualStimuliHandler(isVisualDisabled: boolean, debouncedVisualColor: string) {
        await fetch('/api/visual', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                isDisabled: isVisualDisabled,
                color: debouncedVisualColor,
            }),
        })
        .then((response) => response.json())
        .then((data) => {
            console.log('successful POST request', data)
        })
        .catch((error) => {
            console.error('Error in POST request', error)
        })
    }
    
	// whenever the Disabled and Color state is changed, send a POST request to update settings
	useEffect(() => {
		if (!isInitialRender.current) {
            // ? put the async function directly in this useEffect?
			visualStimuliHandler(isVisualDisabled, debouncedVisualColor)
		} else {
			isInitialRender.current = false
		}
	}, [isVisualDisabled, debouncedVisualColor])


	return (
		<div className="flex flex-col items-center gap-4">
			<h4>Visual Control Panel</h4>
			<button onClick={(e) => setIsVisualDisabled(false)}>Visual Toggle</button>
			<button onClick={(e) => setVisualColor('00FF00')}>Visual Color</button>
		</div>
	)
}
