import { ControlDefinition } from './_control'

// TYPES
export interface SteppedSliderDefinition extends ControlDefinition {
	value: SteppedSliderValueDefinition
	options: SteppedSliderValueDefinition[]
}
export type SteppedSliderValueDefinition = string | number
