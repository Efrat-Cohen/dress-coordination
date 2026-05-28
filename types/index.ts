export type AuthMethod = "email" | "google";

export type MemberRole = "admin" | "member";

export type EventType = "wedding" | "bar_mitzvah" | "other";

export type ReactionType = "thumbs_up" | "heart" | "wow" | "bought_it";

export interface UserProfile {
  name: string;
  email: string;
  authMethod: AuthMethod;
  createdAt?: Date;
}

export interface Group {
  id: string;
  groupName: string;
  eventType: EventType;
  createdBy: string;
  createdAt: Date;
}

export interface GroupMember {
  userId: string;
  role: MemberRole;
  joinedAt: Date;
  name?: string;
  email?: string;
}

export interface Dress {
  id: string;
  groupId: string;
  imageUrl: string;
  description?: string;
  uploadedBy: string;
  uploadedByName?: string;
  averageScore: number;
  voterCount: number;
  createdAt: Date;
}

export interface Rating {
  userId: string;
  stars: number;
  updatedAt: Date;
}

export interface Comment {
  id: string;
  dressId: string;
  userId: string;
  userName: string;
  userStars: number;
  text: string;
  createdAt: Date;
}

export interface CommentReaction {
  userId: string;
  emojiType: ReactionType;
}

export interface Invitation {
  token: string;
  groupId: string;
  email: string;
  expiresAt: Date;
  used: boolean;
  createdBy: string;
}

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  wedding: "חתונה",
  bar_mitzvah: "בר/בת מצווה",
  other: "אחר",
};

export const REACTION_LABELS: Record<ReactionType, string> = {
  thumbs_up: "👍",
  heart: "❤️",
  wow: "😮",
  bought_it: "קניתי",
};
