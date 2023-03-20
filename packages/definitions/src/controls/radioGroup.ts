import { ControlDefinition } from './_control'

// TYPES
export interface RadioGroupDefinition extends ControlDefinition {
	value: string | null
	options: string[]
}

// DEFAULTS
export const defaultRadioGroupOptionDefinition: RadioGroupDefinition = {
	name: undefined,
	onChange: undefined,
	value: null,
	options: [],
}
