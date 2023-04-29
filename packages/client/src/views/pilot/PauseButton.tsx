import { useEffect, useState, MutableRefObject } from "react";
import { Socket } from "socket.io-client";
import { PauseMessageDefinition } from "@definitions/webSocketsApi/message";
import { PauseDefinition, defaultPauseDefinition, PauseDefinitionKey } from "@definitions/stimuli/pause";

interface Props {
  isInitialRender: MutableRefObject<boolean>;
  webSocket: Socket | null;
  room: string | null;
}

// Pause component: on pause the states of all of the stimuli are saved in session storage and set to `isDisabled: true`
// on unpause, the state that was saved in storage will be returned to each of the stimuli controls
export default function PauseButton(props: Props) {
  const { isInitialRender, webSocket, room } = props;
  const [isPaused, setIsPaused] = useState(false);

//  send a webSocket message to the listeners in each of the stimuli to pause the stimuli
  useEffect(() => {
    if (!isInitialRender.current) {
        const pauseWebSocketMessage: PauseMessageDefinition = {
            sender: 'PILOT',
            recipient: 'PILOT',
            action: 'REQUEST',
            payload: {
                ...defaultPauseDefinition,
                isPaused: isPaused
            } as PauseDefinition
        }
        webSocket?.emit(PauseDefinitionKey, pauseWebSocketMessage)
    } else {
        isInitialRender.current = false
    }
  }, [isPaused])

  return (
    <button onClick={() => setIsPaused((e) => !e)}>
      {isPaused ? "unpause" : "pause"}
    </button>
  );
}
