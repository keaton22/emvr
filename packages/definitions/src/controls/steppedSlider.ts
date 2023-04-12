import { ControlDefinition } from './_control'

// TYPES
export interface SteppedSliderDefinition extends ControlDefinition {
	value: SteppedSliderValueDefinition
	onChange: (value: SteppedSliderValueDefinition) => void
	options: SteppedSliderValueDefinition[]
}
export type SteppedSliderValueDefinition = string | number
