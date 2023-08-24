'use client'
import { useEffect, useState, MutableRefObject, Dispatch, SetStateAction } from 'react'
import {
	VisualKey,
	VisualKeyDefinition,
	defaultVisualDefinition,
	ColorOptionsDefinition,
	defaultVisualColorOptions,
} from '~/definitions/stimuli/visual'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { useDebounce } from 'usehooks-ts'
import ControlPanel from '~/app/[roomId]/components/pilot/ControlPanel'
import SteppedSlider from '~/components/stimuli/SteppedSlider'
import PrivateChannel from 'pusher-js/types/src/core/channels/private_channel'

interface Props {
	roomId: string | undefined
	isPaused: boolean
	isDisabled: boolean
	setIsDisabled: Dispatch<SetStateAction<boolean>>
	isInitialRender: MutableRefObject<boolean>
	pusherConnectionChannel: PrivateChannel
}

export default function VisualControlPanel(props: Props) {
	// in the array of default colors, find the index of the item (color) in that array that matches the 'default (selected) color' (i.e. the defaultDefinition.color)
	const defaultColorOptionIndex = defaultVisualColorOptions.indexOf(defaultVisualDefinition.color)
	// make a state variable to track the index of the selected color (we will need this when working with the SteppedSlider)
	const [ColorOptionIndex, setColorOptionIndex] = useState<number>(defaultColorOptionIndex)
	const [Color, setColor] = useState<ColorOptionsDefinition>(defaultVisualDefinition.color)
	const debouncedColor = useDebounce(Color, 400)

	function handleIsToggledChange(isSelected: boolean) {
		props.setIsDisabled(!isSelected)
	}

	function handleColorChange(options: ColorOptionsDefinition[], value: number) {
		setColorOptionIndex(value)
		const newColorOption = options[value]
		setColor(newColorOption as ColorOptionsDefinition)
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
			console.log('visual settings updated!')
			// create a pusher message to send to the passenger whenever the settings are changed
			const pusherMessage: MessageDefinition<VisualKeyDefinition> = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
				payload: {
					stimuliKey: VisualKey,
					roomId: props.roomId,
					data: {
						...defaultVisualDefinition,
						isDisabled: props.isDisabled,
						color: debouncedColor,
					},
				},
			}
			// trigger a 'visual' message to any clients listening on this 'connection' channel
			const pusherChannel = `client-${pusherMessage.payload.stimuliKey}`
			props.pusherConnectionChannel.trigger(pusherChannel, pusherMessage)
		}
	}, [props.isDisabled, debouncedColor, props.pusherConnectionChannel, props.roomId, props.isInitialRender])

	return (
		<ControlPanel
			name={VisualKey}
			isToggleSelected={!props.isDisabled}
			isTogglePaused={props.isPaused}
			onIsToggledChanged={handleIsToggledChange}
			settings={[
				<SteppedSlider
					name="color"
					key={'COLOR'}
					aria-label="color"
					value={ColorOptionIndex}
					hasMinMax={true}
					options={defaultVisualColorOptions}
					onChange={(value) => handleColorChange(defaultVisualColorOptions, value)}
					isDisabled={props.isDisabled}
				/>,
			]}
		/>
	)
}
