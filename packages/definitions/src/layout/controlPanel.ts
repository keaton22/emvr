import { ChangeEvent } from 'react'

// TYPES
export interface ControlPanelDefinition {
	name: string
	isToggled: boolean
	onIsToggledChanged: (isSelected: boolean) => void
	settings: JSX.Element[]
}
