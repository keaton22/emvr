// TYPES
export interface RoomOccupancyDefinition {
	isPilotConnected: boolean;
	isPassegnerConnected: boolean;
}

export interface RoomCardDefinition {
	title: string;
	imageUrl: string;
	alt: string;
	occupancy: RoomOccupancyDefinition;
}

export interface RoomIndicatorDefinition {
	isOccupied: boolean;
}

// DEFAULTS
export const defaultRoomOccupancyDefinition: RoomOccupancyDefinition = {
	isPilotConnected: false,
	isPassegnerConnected: false,
};

export const defaultRoomCardDefinition: RoomCardDefinition = {
	title: '',
	imageUrl: '',
	alt: '',
	occupancy: defaultRoomOccupancyDefinition,
};

export const defaultRoomIndicatorDefinition: RoomIndicatorDefinition = {
	isOccupied: false,
};
