import { ChangeEvent } from 'react'

// TYPES
export interface ControlPanelDefinition {
	name: string
	isToggleSelected: boolean
	onIsToggledChanged: (isSelected: boolean) => void
	settings: JSX.Element[]
}
