import { ControlDefinition } from './_control'

// TYPES
export interface ToggleDefintion extends ControlDefinition {
	value: boolean
}

// DEFAULTS
export const defaultToggleDefinition: ToggleDefintion = {
	name: undefined,
	onChange: undefined,
	value: false,
}
