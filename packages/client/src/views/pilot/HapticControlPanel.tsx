import {
	defaultHapticDefinition,
	defaultHapticIntensityOptions,
	HapticDefinition,
	HapticDefinitionKey,
	HapticIntensityOptionsDefinition,
} from '@definitions/stimuli/haptic'
import { MessageDefinition } from '@definitions/webSocketsApi/message'
import { ChangeEvent, MutableRefObject, useEffect, useState } from 'react'
import { Socket } from 'socket.io-client'
import ControlPanel from '~/components/pilot/ControlPanel'
import SteppedSlider from '~/components/pilot/SteppedSlider'

interface Props {
	isInitialRender: MutableRefObject<boolean>
	webSocket: Socket | null
	room: number | null
}

export default function HapticControlPanel(props: Props) {
	const { isInitialRender, webSocket, room } = props
	const [isHapticsToggled, setIsHapticsToggled] = useState<boolean>(false)
	const [hapticsIntensity, setHapticsIntensity] = useState<HapticIntensityOptionsDefinition>('MEDIUM')

	// when haptics settings are changed
	useEffect(() => {
		// prevent this useEffect from being run on page load
		if (!isInitialRender.current) {
			const hapticWebSocketMessage: MessageDefinition = {
				sender: 'PILOT',
				recipient: 'SERVER',
				action: 'REQUEST',
                room: room,
				payload: {
					...defaultHapticDefinition,
					isEnabled: isHapticsToggled,
					intensity: hapticsIntensity,
				} as HapticDefinition,
			}
			webSocket?.emit(HapticDefinitionKey, hapticWebSocketMessage)
		} else {
			isInitialRender.current = false
		}
	}, [isHapticsToggled, hapticsIntensity])

	// handle toggled (on/off)
	function handleHapticsIsToggledChange(event: ChangeEvent<HTMLInputElement>) {
		setIsHapticsToggled(event.target.checked)
	}

	// handle intensity
	function handleHapticsIntensityChange(event: ChangeEvent<HTMLInputElement>) {
		setHapticsIntensity(event.target.value as HapticIntensityOptionsDefinition)
	}

	return (
		<div className="w-80">
			<ControlPanel
				name={HapticDefinitionKey}
				isToggled={isHapticsToggled}
				onIsToggledChanged={handleHapticsIsToggledChange}
				settings={[
					<SteppedSlider
						key="intensity"
						name="intensity"
						isEnabled={isHapticsToggled}
						onChange={handleHapticsIntensityChange}
						value={hapticsIntensity}
						options={defaultHapticIntensityOptions}
					/>,
				]}
			/>
		</div>
	)
}
