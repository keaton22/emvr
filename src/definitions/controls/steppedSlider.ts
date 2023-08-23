import { AriaSliderProps } from 'react-aria'
import { ControlDefinition } from './_control'

// TYPES
export type SteppedSliderOptionDefinition = string | number
// define a union of all the properties from the React ARIA component that need to be omitted or overridden
type OmitTheseAriaSliderPropValues = 'aria-label' | 'minValue' | 'maxValue' | 'step'
// import the relevant React ARIA type, but omit the properties defined above
type CustomAriaSliderProps = Omit<AriaSliderProps<number>, OmitTheseAriaSliderPropValues>
// create a "public" definition that doesn't expose certain properties
export interface PublicSteppedSliderDefinition extends ControlDefinition, CustomAriaSliderProps {
	value: number
	hasMinMax: boolean
	onChange: (value: number) => void
	options: SteppedSliderOptionDefinition[]
}
// create a "private" definition that exposes all properties
export interface PrivateSteppedSliderDefinition extends PublicSteppedSliderDefinition {
	minValue: number
	maxValue: number
	step: number
}

// DEFAULTS
export const defaultPublicSteppedSliderDefinition: PublicSteppedSliderDefinition = {
	name: '',
	'aria-label': '',
	value: 0,
	hasMinMax: false,
	options: [],
	onChange: (value = 0) => {},
	isDisabled: false,
}
export const defaultPrivateSteppedSliderDefinition: PrivateSteppedSliderDefinition = {
	...defaultPublicSteppedSliderDefinition,
	minValue: 0,
	maxValue: 1,
	step: 1,
}
