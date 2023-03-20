import { ChangeEvent } from 'react'

// TYPES
export interface ControlPanelDefinition {
	name: string
	isToggled: boolean
	onIsToggledChanged: (event: ChangeEvent<HTMLInputElement>) => void
	settings: JSX.Element[]
}
