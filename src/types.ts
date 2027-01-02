export interface TikTokUser {
  userId: string;
  uniqueId: string;
  nickname: string;
  profilePictureUrl?: string;
}

export interface ChatEventPayload {
  user: TikTokUser;
  comment: string;
  timestamp: number;
}

export interface GiftEventPayload {
  user: TikTokUser;
  eventId?: string;
  giftId: number;
  giftName: string;
  giftType: number;
  repeatCount: number;
  repeatEnd: boolean;
  diamondCount: number;
  totalDiamonds: number;
  timestamp: number;
}

export interface LikeEventPayload {
  user: TikTokUser;
  likeCount: number;
  totalLikeCount: number;
  timestamp: number;
}

export interface MemberEventPayload {
  user: TikTokUser;
  timestamp: number;
}

export interface ConnectionStatusPayload {
  status: 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';
  username?: string;
  roomId?: string;
  message?: string;
}
