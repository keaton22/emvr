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
			<div className="grid w-80 grid-cols-6">
				<div className="col-span-2 flex flex-col items-center justify-center gap-2">
					{/* <span className="normal-case">{props.name}</span> */}
					<Toggle
						name={props.name}
						aria-label={`${props.name} Toggle`}
						isSelected={isToggleSelected}
                        isPaused={props.isTogglePaused}
						onChange={(isSelected) => handleToggledChanged(isSelected)}
					>
						{props.name}
					</Toggle>
				</div>

				<div className="col-span-4 flex flex-col items-center gap-5">
					{props.settings.map((setting) => (
						<div
							key={setting.key}
							className="flex w-48 flex-col items-center gap-4"
						>
							<span>{setting.key}</span>
							{setting}
						</div>
					))}
				</div>
			</div>
		</>
	)
}
