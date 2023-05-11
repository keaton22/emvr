export const RoomActionKey = 'JOIN OR DISCONNECT FROM ROOM'

export interface RoomDefinition {
	roomId: string
	isPilotConnected: boolean
	isPassengerConnected: boolean
}
