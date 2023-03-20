import { ChangeEvent } from 'react'

// TYPES
export interface ControlDefinition {
	name: string | undefined
	onChange: ((event: ChangeEvent<HTMLInputElement>) => void) | undefined
	isEnabled?: boolean
}
