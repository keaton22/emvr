import { ControlDefinition } from './_control'
import { AriaSliderProps } from 'react-aria'

// TYPES
// define a union of all the properties from the React ARIA component that need to be omitted or overridden
type OmitTheseAriaSliderPropValues = 'aria-label' | 'minValue' | 'maxValue' | 'step'
// import the relevant React ARIA type, but omit the properties defined above
type CustomAriaSliderProps = Omit<AriaSliderProps<number>, OmitTheseAriaSliderPropValues>
// create a "public" definition that doesn't expose certain properties
export interface PublicSmoothSliderDefinition extends ControlDefinition, CustomAriaSliderProps {
	value: number
	onChange: (value: number) => void
}
// create a "private" definition that exposes all properties
export interface PrivateSmoothSliderDefinition extends PublicSmoothSliderDefinition {
	minValue: number
	maxValue: number
	step: number
}

// DEFAULTS
export const defaultPublicSmoothSliderDefinition: PublicSmoothSliderDefinition = {
	name: '',
	'aria-label': '',
	value: 0,
	onChange: (value = 0) => {},
	isDisabled: false,
}
export const defaultPrivateSmoothSliderDefinition: PrivateSmoothSliderDefinition = {
	...defaultPublicSmoothSliderDefinition,
	minValue: 0,
	maxValue: 1,
	step: 0.01,
}
