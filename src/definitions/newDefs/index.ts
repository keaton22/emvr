
export interface ResponseBody {
    status: number,
    message: string | any
}

export interface RoomConnectionData {
    connectedPilotId?: string | null,
    connectedPassengerId?: string | null,
}

