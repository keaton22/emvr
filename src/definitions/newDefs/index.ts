import { ConnectionKeyDefinition } from './../connection/_connection';
import { SenderNounDefinition } from '~/definitions/pusherApi/message'

export interface ResponseBody {
    status: number,
    message: string
}

export interface RoomConnectionData {
    connectedPilotId?: string | null,
    connectedPassengerId?: string | null,
}

export interface User {
	id: string
	sender: SenderNounDefinition
}