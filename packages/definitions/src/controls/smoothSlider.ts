import { ControlDefinition } from './_control'

// TYPES
export interface SmoothSliderDefinition extends ControlDefinition {
	value: SmoothSliderValueDefinition
}
export type SmoothSliderValueDefinition = number

// DEFAULTS
export const defaultSmoothSliderDefinition: SmoothSliderDefinition = {
	name: undefined,
	onChange: undefined,
	value: 0,
}
