// TYPES
export interface AboutJsonDefinition {
	id: string;
	imageUrl: string;
	title: string;
	body: string;
}

// DEFAULTS
export const defaultAboutJsonDefinition: AboutJsonDefinition = {
	id: '',
	imageUrl: '',
	title: '',
	body: '',
};
