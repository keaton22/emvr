import { useEffect, useRef, useState, MutableRefObject } from "react";
import { Socket } from "socket.io-client";
import { MessageDefinition, PauseMessageDefinition } from "@definitions/webSocketsApi/message";
import { PauseDefinition, defaultPauseDefinition, PauseDefinitionKey } from "@definitions/stimuli/pause";

interface Props {
  isInitialRender: MutableRefObject<boolean>;
  webSocket: Socket | null;
  room: string | null;
}

// Pause component: upon a button being clicked to pause, the states of all of the stimuli get set to isDisabled: true
// It needs to be so that when that happens, the toggle re-renders to show the current state as isDisabled: true
// When it is unpaused, the states all go back to their original state

export default function PauseButton(props: Props) {
  const { isInitialRender, webSocket, room } = props;
  const [isPaused, setIsPaused] = useState(false);

  function handlePause() {
    if (!isPaused) {
      setIsPaused(true);
    } else {
      setIsPaused(false);
    }
  }
  
//  send out a websocket message to send a message to each of the stimuli so that
//  they can update their state based upon the pause state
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
    <button onClick={() => handlePause()}>
      {isPaused ? "unpause" : "pause"}
    </button>
  );
}
