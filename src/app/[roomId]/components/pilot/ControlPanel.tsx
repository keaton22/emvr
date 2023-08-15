import { ControlPanelDefinition } from '~/definitions/layout/controlPanel'
import { useState } from 'react'
import Toggle from '~/components/stimuli/Toggle'

export default function ControlPanel(props: ControlPanelDefinition) {
	const [isToggleSelected, setIsToggleSelected] = useState<boolean>(props.isToggleSelected)

	function handleToggledChanged(isSelected: boolean) {
		setIsToggleSelected(isSelected)
		props.onIsToggledChanged(isSelected)
	}

	return (
		<>
			<div className="w-full font-poppins font-semibold text-emvr-gray-400 lg:flex lg:flex-grow lg:basis-2/6 lg:flex-col">
				<div className="text-sm tracking-[1.5px] lg:text-center">{props.name}</div>
				<div className="mb-4 h-[3px] w-full bg-white"></div>

				<div className="ml-4 flex justify-between gap-[38px] lg:ml-0 lg:flex-col lg:items-center">
					<Toggle
						name={props.name}
						aria-label={`${props.name} Toggle`}
						isSelected={isToggleSelected}
						isPaused={props.isTogglePaused}
						onChange={(isSelected) => handleToggledChanged(isSelected)}
					/>

					{props.settings.map((setting) => (
						<div
							key={setting.key}
							className="flex w-full flex-col items-center gap-4"
						>
							{setting}
							<div>
								<span className="text-xs">{setting.key}</span>
							</div>
						</div>
					))}
				</div>
			</div>
		</>
	)
}
