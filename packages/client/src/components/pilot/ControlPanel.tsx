import Toggle from '~/components/pilot/Toggle'
import { ControlPanelDefinition } from '@definitions/layout/controlPanel'

export default function ControlPanel(props: ControlPanelDefinition) {
	return (
		<>
			<div className="grid grid-cols-6">
				<div className="col-span-2 flex flex-col items-center justify-center gap-2">
					{/* <span className="normal-case">{props.name}</span> */}
					<Toggle
						name={props.name}
						value={props.isToggled}
						onChange={props.onIsToggledChanged}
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
