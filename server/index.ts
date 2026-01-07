import { createServer } from "http";
import { Server, Socket } from "socket.io";
import type {
  Room,
  Participant,
  DelegationLevel,
  RoomState,
  VoteResult,
  ServerToClientEvents,
  ClientToServerEvents,
} from "../src/types";

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3001;
const ROOM_TTL_MS = (process.env.ROOM_TTL_MINUTES ? parseInt(process.env.ROOM_TTL_MINUTES) : 60) * 60 * 1000;

const rooms = new Map<string, Room>();
const socketToRoom = new Map<string, string>();

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function getUniqueRoomCode(): string {
  let code = generateRoomCode();
  while (rooms.has(code)) {
    code = generateRoomCode();
  }
  return code;
}

function getRoomState(room: Room): RoomState {
  const participants = Array.from(room.participants.values()).map((p) => ({
    ...p,
    vote: room.isRevealed ? p.vote : null,
  }));

  return {
    code: room.code,
    topic: room.topic,
    participants,
    isRevealed: room.isRevealed,
  };
}

function cleanupExpiredRooms(io: Server<ClientToServerEvents, ServerToClientEvents>) {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now - room.createdAt > room.ttl) {
      io.to(code).emit("roomClosed");
      rooms.delete(code);
      console.log(`Room ${code} expired and was deleted`);
    }
  }
}

const httpServer = createServer();
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

setInterval(() => cleanupExpiredRooms(io), 60000);

io.on("connection", (socket: Socket<ClientToServerEvents, ServerToClientEvents>) => {
  console.log(`Client connected: ${socket.id}`);

  socket.on("createRoom", (name: string, callback) => {
    const code = getUniqueRoomCode();
    const participant: Participant = {
      id: socket.id,
      name,
      vote: null,
      hasVoted: false,
    };

    const room: Room = {
      id: socket.id,
      code,
      topic: "",
      participants: new Map([[socket.id, participant]]),
      isRevealed: false,
      createdAt: Date.now(),
      ttl: ROOM_TTL_MS,
    };

    rooms.set(code, room);
    socketToRoom.set(socket.id, code);
    socket.join(code);

    console.log(`Room ${code} created by ${name}`);
    callback({ success: true, roomCode: code });
    socket.emit("roomState", getRoomState(room));
  });

  socket.on("joinRoom", (roomCode: string, name: string, callback) => {
    const code = roomCode.toUpperCase();
    const room = rooms.get(code);

    if (!room) {
      callback({ success: false, error: "Room not found" });
      return;
    }

    const existingParticipant = room.participants.get(socket.id);
    if (existingParticipant) {
      socketToRoom.set(socket.id, code);
      socket.join(code);
      console.log(`${existingParticipant.name} rejoined room ${code}`);
      callback({ success: true });
      socket.emit("roomState", getRoomState(room));
      return;
    }

    const existingNames = Array.from(room.participants.values()).map((p) => p.name.toLowerCase());
    if (existingNames.includes(name.toLowerCase())) {
      callback({ success: false, error: "Name already taken in this room" });
      return;
    }

    const participant: Participant = {
      id: socket.id,
      name,
      vote: null,
      hasVoted: false,
    };

    room.participants.set(socket.id, participant);
    socketToRoom.set(socket.id, code);
    socket.join(code);

    console.log(`${name} joined room ${code}`);
    callback({ success: true });

    socket.emit("roomState", getRoomState(room));
    socket.to(code).emit("participantJoined", participant);
  });

  socket.on("vote", (level: DelegationLevel) => {
    const code = socketToRoom.get(socket.id);
    if (!code) return;

    const room = rooms.get(code);
    if (!room) return;

    const participant = room.participants.get(socket.id);
    if (!participant) return;

    if (room.isRevealed) return;

    participant.vote = level;
    participant.hasVoted = true;

    io.to(code).emit("voteUpdated", socket.id, true);

    const allVoted = Array.from(room.participants.values()).every((p) => p.hasVoted);
    if (allVoted) {
      room.isRevealed = true;
      const results: VoteResult[] = Array.from(room.participants.values())
        .filter((p) => p.vote !== null)
        .map((p) => ({
          participantName: p.name,
          vote: p.vote as DelegationLevel,
        }));
      io.to(code).emit("revealed", results);
    }
  });

  socket.on("reveal", () => {
    const code = socketToRoom.get(socket.id);
    if (!code) return;

    const room = rooms.get(code);
    if (!room) return;

    if (room.isRevealed) return;

    room.isRevealed = true;
    const results: VoteResult[] = Array.from(room.participants.values())
      .filter((p) => p.vote !== null)
      .map((p) => ({
        participantName: p.name,
        vote: p.vote as DelegationLevel,
      }));
    io.to(code).emit("revealed", results);
  });

  socket.on("setTopic", (topic: string) => {
    const code = socketToRoom.get(socket.id);
    if (!code) return;

    const room = rooms.get(code);
    if (!room) return;

    room.topic = topic;
    io.to(code).emit("topicChanged", topic);
  });

  socket.on("resetVotes", () => {
    const code = socketToRoom.get(socket.id);
    if (!code) return;

    const room = rooms.get(code);
    if (!room) return;

    room.isRevealed = false;
    for (const participant of room.participants.values()) {
      participant.vote = null;
      participant.hasVoted = false;
    }

    io.to(code).emit("roomState", getRoomState(room));
  });

  socket.on("leaveRoom", () => {
    handleDisconnect(socket);
  });

  socket.on("disconnect", () => {
    handleDisconnect(socket);
  });

  function handleDisconnect(socket: Socket<ClientToServerEvents, ServerToClientEvents>) {
    const code = socketToRoom.get(socket.id);
    if (!code) return;

    const room = rooms.get(code);
    if (!room) return;

    const participant = room.participants.get(socket.id);
    room.participants.delete(socket.id);
    socketToRoom.delete(socket.id);
    socket.leave(code);

    if (participant) {
      console.log(`${participant.name} left room ${code}`);
      io.to(code).emit("participantLeft", socket.id);
    }

    if (room.participants.size === 0) {
      rooms.delete(code);
      console.log(`Room ${code} deleted (empty)`);
    }
  }
});

httpServer.listen(PORT, () => {
  console.log(`Socket.IO server running on port ${PORT}`);
});

export { io, rooms };
