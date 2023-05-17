import { ControlDefinition } from './_control'
import { AriaSwitchProps } from 'react-aria'

// TYPES
// define a union of all the properties from the React ARIA component that need to be omitted or overridden
type OmitTheseAriaTogglePropValues = 'name' | 'aria-label' | 'isSelected' | 'isDisabled'
// import the relevant React ARIA type, but omit the properties defined above
type CustomAriaSwitchProps = Omit<AriaSwitchProps, OmitTheseAriaTogglePropValues>
export interface ToggleDefintion extends ControlDefinition, CustomAriaSwitchProps {
	isSelected: boolean
    isDisabled: boolean
	onChange: (isSelected: boolean) => void
}

// DEFAULTS
export const defaultToggleDefinition: ToggleDefintion = {
	name: '',
	'aria-label': '',
	isSelected: false,
    isDisabled: false,
	onChange: (isSelected = false) => {},
}
