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
			<div className="mb-8 w-full font-poppins font-semibold text-emvr-gray-400">
				{/* <span className="normal-case">{props.name}</span> */}
				<div className="text-sm tracking-[1.5px]">{props.name}</div>
				<div className="mb-4 h-[3px] w-full bg-white"></div>

				<div className="ml-4 flex justify-between">
					<Toggle
						name={props.name}
						aria-label={`${props.name} Toggle`}
						isSelected={isToggleSelected}
						isPaused={props.isTogglePaused}
						onChange={(isSelected) => handleToggledChanged(isSelected)}
					/>
					{/* {props.name} */}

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
			</div>
		</>
	)
}
