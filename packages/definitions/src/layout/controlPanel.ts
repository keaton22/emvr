import { ChangeEvent } from 'react'

// TYPES
export interface ControlPanelDefinition {
	name: string
	isToggleSelected: boolean
    isToggleDisabled: boolean
	onIsToggledChanged: (isSelected: boolean) => void
	settings: JSX.Element[]
}
