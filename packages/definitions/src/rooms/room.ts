export const RoomDefinitionKey = 'JOIN ROOM'

export const RoomDisconnectKey = 'USER DISCONNECTED FROM ROOM'

export interface RoomDefinition {
    roomId: string,
    isPilotConnected: boolean,
    isPassengerConnected: boolean
}