export type RoomDefinitionKeyType = typeof RoomDefinitionKey

export const RoomDefinitionKey = 'JOIN ROOM'

export interface RoomDefinition {
	isConnected: boolean
	room: RoomOptionsDefinition
}

export type RoomOptionsDefinition = '1' | '2' | '3' | '4'

export const defaultRoomDefinition: RoomDefinition = {
	isConnected: false,
	room: '1',
}

export const defaultRoomOptions: RoomOptionsDefinition[] = ['1', '2', '3', '4']
