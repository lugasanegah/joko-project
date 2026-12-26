import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { ControlEvent, TikTokLiveConnection, WebcastEvent } from 'tiktok-live-connector';
import type {
  ChatEventPayload,
  ConnectionStatusPayload,
  GiftEventPayload,
  LikeEventPayload,
  MemberEventPayload,
  TikTokUser,
} from '../src/types.js';

const PORT = Number(process.env.PORT ?? 3001);
const EULER_API_KEY = process.env.EULER_API_KEY?.trim() || undefined;

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
  },
});

let tiktokConnection: TikTokLiveConnection | null = null;
let currentStatus: ConnectionStatusPayload = { status: 'idle' };

function broadcastStatus(next: ConnectionStatusPayload): void {
  currentStatus = next;
  io.emit('tiktok:status', next);
}

function extractUser(raw: Record<string, unknown> | undefined): TikTokUser {
  const userObj = (raw?.user as Record<string, unknown> | undefined) ?? raw ?? {};
  const avatarUrls = (userObj.profilePicture as { url?: string[] } | undefined)?.url;
  return {
    userId: String(userObj.userId ?? 'unknown'),
    uniqueId: String(userObj.uniqueId ?? 'viewer'),
    nickname: String(userObj.nickname ?? userObj.uniqueId ?? 'Viewer'),
    profilePictureUrl:
      typeof userObj.profilePictureUrl === 'string'
        ? userObj.profilePictureUrl
        : avatarUrls?.[0],
  };
}

async function disconnectTikTok(): Promise<void> {
  if (tiktokConnection) {
    try {
      await tiktokConnection.disconnect();
    } catch {
      // Ignore disconnect cleanup errors
    }
    tiktokConnection = null;
  }
  broadcastStatus({ status: 'disconnected' });
}

async function connectTikTok(rawUsername: string): Promise<void> {
  const username = rawUsername.trim().replace(/^@/, '');
  if (!username) {
    throw new Error('Username TikTok tidak boleh kosong.');
  }

  await disconnectTikTok();
  broadcastStatus({ status: 'connecting', username });

  const options = EULER_API_KEY ? { signApiKey: EULER_API_KEY } : {};
  const connection = new TikTokLiveConnection(username, options);
  tiktokConnection = connection;

  connection.on(WebcastEvent.CHAT, (data: unknown) => {
    const raw = data as Record<string, unknown>;
    const payload: ChatEventPayload = {
      user: extractUser(raw),
      comment: String(raw.comment ?? ''),
      timestamp: Date.now(),
    };
    io.emit('tiktok:chat', payload);
  });

  connection.on(WebcastEvent.GIFT, (data: unknown) => {
    const raw = data as Record<string, unknown>;
    const details = (raw.giftDetails as Record<string, unknown> | undefined) ?? {};
    const diamondCount = Number(details.diamondCount ?? raw.diamondCount ?? 0);
    const repeatCount = Number(raw.repeatCount ?? 1);
    const giftType = Number(details.giftType ?? raw.giftType ?? 0);
    const repeatEnd = Boolean(raw.repeatEnd ?? giftType !== 1);

    const payload: GiftEventPayload = {
      user: extractUser(raw),
      giftId: Number(raw.giftId ?? details.id ?? 0),
      giftName: String(details.giftName ?? raw.giftName ?? 'Gift'),
      giftType,
      repeatCount,
      repeatEnd,
      diamondCount,
      totalDiamonds: diamondCount * repeatCount,
      timestamp: Date.now(),
    };
    io.emit('tiktok:gift', payload);
  });

  connection.on(WebcastEvent.LIKE, (data: unknown) => {
    const raw = data as Record<string, unknown>;
    const payload: LikeEventPayload = {
      user: extractUser(raw),
      likeCount: Number(raw.likeCount ?? 1),
      totalLikeCount: Number(raw.totalLikeCount ?? 0),
      timestamp: Date.now(),
    };
    io.emit('tiktok:like', payload);
  });

  connection.on(WebcastEvent.MEMBER, (data: unknown) => {
    const raw = data as Record<string, unknown>;
    const payload: MemberEventPayload = {
      user: extractUser(raw),
      timestamp: Date.now(),
    };
    io.emit('tiktok:member', payload);
  });

  connection.on(ControlEvent.DISCONNECTED, () => {
    broadcastStatus({ status: 'disconnected', username });
  });

  try {
    const state = await connection.connect();
    broadcastStatus({
      status: 'connected',
      username,
      roomId: String(state.roomId),
    });
    console.log(`[TikTok] Connected to @${username} (roomId: ${state.roomId})`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    broadcastStatus({ status: 'error', username, message });
    console.error(`[TikTok] Failed to connect to @${username}:`, message);
    throw error;
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, tiktok: currentStatus });
});

app.post('/api/connect', async (req, res) => {
  const { username } = req.body as { username?: string };
  try {
    await connectTikTok(username ?? '');
    res.json({ ok: true, tiktok: currentStatus });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Gagal konek ke TikTok LIVE';
    res.status(400).json({ ok: false, error: message });
  }
});

app.post('/api/disconnect', async (_req, res) => {
  await disconnectTikTok();
  res.json({ ok: true, tiktok: currentStatus });
});

app.post('/api/simulate', (req, res) => {
  const { type } = req.body as { type?: string };
  const fakeUser: TikTokUser = {
    userId: `sim-${Math.floor(Math.random() * 1000)}`,
    uniqueId: 'viewer_sim',
    nickname: 'Penonton Simulasi',
  };

  if (type === 'chat') {
    const samples = ['!serang', '!boost', 'keren banget!', '!jump', 'semangat bang!'];
    const comment = samples[Math.floor(Math.random() * samples.length)];
    const payload: ChatEventPayload = { user: fakeUser, comment, timestamp: Date.now() };
    io.emit('tiktok:chat', payload);
  } else if (type === 'like') {
    const payload: LikeEventPayload = {
      user: fakeUser,
      likeCount: 15,
      totalLikeCount: 150,
      timestamp: Date.now(),
    };
    io.emit('tiktok:like', payload);
  } else if (type === 'gift-rose') {
    const payload: GiftEventPayload = {
      user: fakeUser,
      giftId: 5655,
      giftName: 'Rose',
      giftType: 1,
      repeatCount: 1,
      repeatEnd: true,
      diamondCount: 1,
      totalDiamonds: 1,
      timestamp: Date.now(),
    };
    io.emit('tiktok:gift', payload);
  } else if (type === 'gift-galaxy') {
    const payload: GiftEventPayload = {
      user: fakeUser,
      giftId: 5660,
      giftName: 'Galaxy',
      giftType: 0,
      repeatCount: 1,
      repeatEnd: true,
      diamondCount: 1000,
      totalDiamonds: 1000,
      timestamp: Date.now(),
    };
    io.emit('tiktok:gift', payload);
  } else {
    res.status(400).json({ ok: false, error: 'Tipe simulasi tidak dikenali.' });
    return;
  }

  res.json({ ok: true });
});

io.on('connection', (socket) => {
  socket.emit('tiktok:status', currentStatus);
});

httpServer.listen(PORT, () => {
  console.log(`[Server] TikTok LIVE Bridge running at http://localhost:${PORT}`);
  const initialUsername = process.env.TIKTOK_USERNAME?.trim();
  if (initialUsername) {
    connectTikTok(initialUsername).catch(() => {
      // Status already emitted to clients
    });
  }
});
