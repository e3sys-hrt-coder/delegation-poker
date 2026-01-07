"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getSocket, connectSocket } from "@/lib/socket";

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleCreateRoom = async () => {
    if (!name.trim()) {
      setError("Please enter your name");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      connectSocket();
      const socket = getSocket();

      socket.emit("createRoom", name.trim(), (response) => {
        setIsLoading(false);
        if (response.success && response.roomCode) {
          sessionStorage.setItem("userName", name.trim());
          sessionStorage.setItem("roomCode", response.roomCode);
          router.push(`/room/${response.roomCode}`);
        } else {
          setError(response.error || "Failed to create room");
        }
      });
    } catch {
      setIsLoading(false);
      setError("Failed to connect to server");
    }
  };

  const handleJoinRoom = async () => {
    if (!name.trim()) {
      setError("Please enter your name");
      return;
    }
    if (!roomCode.trim()) {
      setError("Please enter a room code");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      connectSocket();
      const socket = getSocket();

      socket.emit("joinRoom", roomCode.trim().toUpperCase(), name.trim(), (response) => {
        setIsLoading(false);
        if (response.success) {
          sessionStorage.setItem("userName", name.trim());
          sessionStorage.setItem("roomCode", roomCode.trim().toUpperCase());
          router.push(`/room/${roomCode.trim().toUpperCase()}`);
        } else {
          setError(response.error || "Failed to join room");
        }
      });
    } catch {
      setIsLoading(false);
      setError("Failed to connect to server");
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
          Delegation Poker
        </h1>
        <p className="text-center text-gray-600 mb-8">
          A tool for team decision-making
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Your Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isLoading}
            />
          </div>

          <button
            onClick={handleCreateRoom}
            disabled={isLoading}
            className="w-full py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors disabled:opacity-50"
          >
            {isLoading ? "Creating..." : "Create New Room"}
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">or join existing</span>
            </div>
          </div>

          <div>
            <label htmlFor="roomCode" className="block text-sm font-medium text-gray-700 mb-1">
              Room Code
            </label>
            <input
              id="roomCode"
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="Enter room code"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
              disabled={isLoading}
              maxLength={6}
            />
          </div>

          <button
            onClick={handleJoinRoom}
            disabled={isLoading}
            className="w-full py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            {isLoading ? "Joining..." : "Join Room"}
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <h2 className="text-sm font-semibold text-gray-700 mb-2">
            What is Delegation Poker?
          </h2>
          <p className="text-sm text-gray-600">
            Delegation Poker is a Management 3.0 practice that helps teams decide
            how much authority to delegate for different decisions. Each level
            (1-7) represents a different degree of delegation, from &quot;Tell&quot; to
            &quot;Delegate&quot;.
          </p>
        </div>
      </div>
    </main>
  );
}
