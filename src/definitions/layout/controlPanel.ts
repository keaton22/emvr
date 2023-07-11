// TYPES
export interface ControlPanelDefinition {
	name: string
	isToggleSelected: boolean
    isTogglePaused: boolean
	onIsToggledChanged: (isSelected: boolean) => void
	settings: JSX.Element[]
}
