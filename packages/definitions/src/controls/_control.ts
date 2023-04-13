// TYPES
export interface ControlDefinition {
	name: string
	// force an aria-label to be defined when a 'control' is instantiated
	'aria-label': string
	// create the most generic 'onChange' method possible (other 'controls' can then customize it to fit their needs)
	onChange: (...args: any[]) => any
	isDisabled?: boolean
}
