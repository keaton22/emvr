export const RoomDefinitionKey = 'JOIN ROOM'

export const joinEvent = 'USER JOINED'

export interface RoomDefinition {
    roomId: string,
    isPilotConnected: boolean,
    isPassengerConnected: boolean
}