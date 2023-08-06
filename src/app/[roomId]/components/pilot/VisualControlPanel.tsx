'use client'
import { useEffect, useState, MutableRefObject } from 'react'
import {
	VisualKey,
	VisualKeyDefinition,
	defaultVisualDefinition,
	ColorOptionsDefinition,
	defaultVisualColorOptions,
} from '~/definitions/stimuli/visual'
import { MessageDefinition } from '~/definitions/pusherApi/message'
import { useDebounce } from 'usehooks-ts'
import { stimuliHandler } from '~/utils'
import ControlPanel from '~/app/[roomId]/components/pilot/ControlPanel'
import SteppedSlider from '~/components/stimuli/SteppedSlider'
import PrivateChannel from 'pusher-js/types/src/core/channels/private_channel'

interface Props {
	roomId: string | undefined
	isPaused: boolean
	isInitialRender: MutableRefObject<boolean>
	pusherConnectionChannel: PrivateChannel
}

export default function VisualControlPanel(props: Props) {
	// in the array of default colors, find the index of the item (color) in that array that matches the 'default (selected) color' (i.e. the defaultDefinition.color)
	const defaultColorOptionIndex = defaultVisualColorOptions.indexOf(defaultVisualDefinition.color)
	const [isDisabled, setIsDisabled] = useState<boolean>(true)
	// make a state variable to track the index of the selected color (we will need this when working with the SteppedSlider)
	const [ColorOptionIndex, setColorOptionIndex] = useState<number>(defaultColorOptionIndex)
	const [Color, setColor] = useState<ColorOptionsDefinition>(defaultVisualDefinition.color)
	const debouncedColor = useDebounce(Color, 400)

	function handleIsToggledChange(isSelected: boolean) {
		setIsDisabled(!isSelected)
	}

	function handleColorChange(options: ColorOptionsDefinition[], value: number) {
		setColorOptionIndex(value)
		const newColorOption = options[value]
		setColor(newColorOption as ColorOptionsDefinition)
	}

	// when  settings are changed
	useEffect(() => {
		if (!props.isInitialRender.current) {
			// if the roomId is undefined, throw an error
			if (props.roomId === undefined) {
				throw new Error(`the roomId is invalid (it is currently 'undefined' but needs to be a string)!`)
			}
			// if the connection to the room is not established
			if (!props.isConnected) {
				throw new Error(`the client is not connected to the room yet`)
			}
			const visualPusherMessage: MessageDefinition<VisualKeyDefinition> = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
				payload: {
					stimuliKey: VisualKey,
					roomId: props.roomId,
					data: {
						...defaultVisualDefinition,
						isDisabled: isDisabled,
						color: debouncedColor,
					},
				},
			}
			// call the stimuliHandler in the `actions` directory to make a POST request
			stimuliHandler(visualPusherMessage).catch((error) => {
				console.error(`error in sending stimuli message`, error)
			})
		} else {
			props.isInitialRender.current = false
		}
	}, [isDisabled, debouncedColor, props.isConnected, props.roomId, props.isInitialRender])

	return (
		<ControlPanel
			name={VisualKey}
			isToggleSelected={!isDisabled}
			isTogglePaused={props.isPaused}
			onIsToggledChanged={handleIsToggledChange}
			settings={[
				<SteppedSlider
					name="color"
					key={'COLOR'}
					aria-label="color"
					value={ColorOptionIndex}
					options={defaultVisualColorOptions}
					onChange={(value) => handleColorChange(defaultVisualColorOptions, value)}
					isDisabled={isDisabled || props.isPaused}
				/>,
			]}
		/>
	)
}
