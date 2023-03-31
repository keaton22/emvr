import { ControlDefinition } from './_control'

// TYPES
export interface SmoothSliderDefinition extends ControlDefinition {
	value: SmoothSliderValueDefinition
	onChange: (value: number | number[]) => void
}
export type SmoothSliderValueDefinition = number

// DEFAULTS
export const defaultSmoothSliderDefinition: SmoothSliderDefinition = {
	name: undefined,
	onChange: (value = 0.5): void => {},
	value: 0,
}
