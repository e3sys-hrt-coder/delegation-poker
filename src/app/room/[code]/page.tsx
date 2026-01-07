"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { getSocket, connectSocket } from "@/lib/socket";
import { ParticipantList, VotingArea, Results, TopicInput } from "@/components";
import type { RoomState, DelegationLevel, VoteResult, Participant } from "@/types";

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const roomCode = params.code as string;

  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<DelegationLevel | null>(null);
  const [results, setResults] = useState<VoteResult[] | null>(null);
  const [error, setError] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [socketId, setSocketId] = useState<string | null>(null);

  const handleRoomState = useCallback((state: RoomState) => {
    setRoomState(state);
    if (!state.isRevealed) {
      setResults(null);
      setSelectedLevel(null);
    }
  }, []);

  const handleParticipantJoined = useCallback((participant: Participant) => {
    setRoomState((prev) => {
      if (!prev) return prev;
      const exists = prev.participants.some((p) => p.id === participant.id);
      if (exists) return prev;
      return {
        ...prev,
        participants: [...prev.participants, participant],
      };
    });
  }, []);

  const handleParticipantLeft = useCallback((participantId: string) => {
    setRoomState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        participants: prev.participants.filter((p) => p.id !== participantId),
      };
    });
  }, []);

  const handleVoteUpdated = useCallback((participantId: string, hasVoted: boolean) => {
    setRoomState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        participants: prev.participants.map((p) =>
          p.id === participantId ? { ...p, hasVoted } : p
        ),
      };
    });
  }, []);

  const handleRevealed = useCallback((voteResults: VoteResult[]) => {
    setResults(voteResults);
    setRoomState((prev) => (prev ? { ...prev, isRevealed: true } : prev));
  }, []);

  const handleTopicChanged = useCallback((topic: string) => {
    setRoomState((prev) => (prev ? { ...prev, topic } : prev));
  }, []);

  const handleError = useCallback((message: string) => {
    setError(message);
  }, []);

  const handleRoomClosed = useCallback(() => {
    setError("Room has been closed");
    setTimeout(() => router.push("/"), 2000);
  }, [router]);

  useEffect(() => {
    const userName = sessionStorage.getItem("userName");
    const storedRoomCode = sessionStorage.getItem("roomCode");

    if (!userName || storedRoomCode !== roomCode) {
      router.push("/");
      return;
    }

    const socket = getSocket();

    const joinRoom = () => {
      socket.emit("joinRoom", roomCode, userName, (response) => {
        if (!response.success) {
          setError(response.error || "Failed to join room");
          setTimeout(() => router.push("/"), 2000);
        }
      });
    };

    const onConnect = () => {
      setIsConnected(true);
      setSocketId(socket.id || null);
      joinRoom();
    };

    const onDisconnect = () => {
      setIsConnected(false);
    };

    socket.on("roomState", handleRoomState);
    socket.on("participantJoined", handleParticipantJoined);
    socket.on("participantLeft", handleParticipantLeft);
    socket.on("voteUpdated", handleVoteUpdated);
    socket.on("revealed", handleRevealed);
    socket.on("topicChanged", handleTopicChanged);
    socket.on("error", handleError);
    socket.on("roomClosed", handleRoomClosed);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    connectSocket();

    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("roomState", handleRoomState);
      socket.off("participantJoined", handleParticipantJoined);
      socket.off("participantLeft", handleParticipantLeft);
      socket.off("voteUpdated", handleVoteUpdated);
      socket.off("revealed", handleRevealed);
      socket.off("topicChanged", handleTopicChanged);
      socket.off("error", handleError);
      socket.off("roomClosed", handleRoomClosed);
    };
  }, [
    roomCode,
    router,
    handleRoomState,
    handleParticipantJoined,
    handleParticipantLeft,
    handleVoteUpdated,
    handleRevealed,
    handleTopicChanged,
    handleError,
    handleRoomClosed,
  ]);

  const handleVote = (level: DelegationLevel) => {
    setSelectedLevel(level);
    const socket = getSocket();
    socket.emit("vote", level);
  };

  const handleReveal = () => {
    const socket = getSocket();
    socket.emit("reveal");
  };

  const handleSetTopic = (topic: string) => {
    const socket = getSocket();
    socket.emit("setTopic", topic);
  };

  const handleReset = () => {
    const socket = getSocket();
    socket.emit("resetVotes");
  };

  const handleLeave = () => {
    const socket = getSocket();
    socket.emit("leaveRoom");
    sessionStorage.removeItem("userName");
    sessionStorage.removeItem("roomCode");
    router.push("/");
  };

  if (error) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-xl p-8 text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <p className="text-gray-600">Redirecting to home...</p>
        </div>
      </main>
    );
  }

  if (!roomState) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-xl p-8 text-center">
          <p className="text-gray-600">Connecting to room...</p>
        </div>
      </main>
    );
  }

  const currentParticipant = roomState.participants.find((p) => p.id === socketId);
  const hasVoted = currentParticipant?.hasVoted || false;
  const allVoted = roomState.participants.every((p) => p.hasVoted);

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <header className="bg-white rounded-xl shadow-md p-4 mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Delegation Poker</h1>
            <p className="text-gray-600">
              Room Code:{" "}
              <span className="font-mono font-bold text-blue-600">{roomCode}</span>
              <button
                onClick={() => navigator.clipboard.writeText(roomCode)}
                className="ml-2 text-sm text-blue-500 hover:text-blue-700"
              >
                Copy
              </button>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span
              className={`flex items-center gap-1 text-sm ${
                isConnected ? "text-green-600" : "text-red-600"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isConnected ? "bg-green-500" : "bg-red-500"
                }`}
              />
              {isConnected ? "Connected" : "Disconnected"}
            </span>
            <button
              onClick={handleLeave}
              className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Leave Room
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <ParticipantList
              participants={roomState.participants}
              currentUserId={socketId || undefined}
            />
          </div>

          <div className="lg:col-span-3 space-y-6">
            <TopicInput
              topic={roomState.topic}
              onSetTopic={handleSetTopic}
              disabled={roomState.isRevealed}
            />

            {results ? (
              <Results results={results} onReset={handleReset} />
            ) : (
              <>
                <VotingArea
                  selectedLevel={selectedLevel}
                  onVote={handleVote}
                  disabled={hasVoted}
                />

                {hasVoted && !allVoted && (
                  <div className="bg-white rounded-lg shadow-md p-4 text-center">
                    <p className="text-gray-600">
                      Waiting for other participants to vote...
                    </p>
                    <button
                      onClick={handleReveal}
                      className="mt-3 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
                    >
                      Force Reveal
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
