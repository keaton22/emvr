// TYPES
export interface InfoCardDefinition {
	id: string
	imageUrl: string
	alt: string
	heading: string
	body: string
}

// DEFAULTS
export const defaultInfoCardDefinition: InfoCardDefinition = {
	id: '',
	imageUrl: '',
	alt: '',
	heading: '',
	body: '',
}
