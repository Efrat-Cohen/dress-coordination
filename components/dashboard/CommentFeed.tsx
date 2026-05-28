"use client";

import { useEffect, useState } from "react";
import { StarRating } from "@/components/ui/StarRating";
import { Button } from "@/components/ui/Button";
import {
  subscribeComments,
  subscribeReactions,
  addComment,
  toggleReaction,
  getUserRating,
} from "@/lib/dresses";
import { REACTION_LABELS, type Comment, type ReactionType } from "@/types";
import { useAuth } from "@/components/providers/AuthProvider";

const REACTION_TYPES: ReactionType[] = ["thumbs_up", "heart", "wow", "bought_it"];

interface CommentFeedProps {
  groupId: string;
  dressId: string;
}

function CommentRow({
  groupId,
  dressId,
  comment,
  currentUserId,
}: {
  groupId: string;
  dressId: string;
  comment: Comment;
  currentUserId: string;
}) {
  const [reactions, setReactions] = useState<{ emojiType: ReactionType; userId: string }[]>([]);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    return subscribeReactions(groupId, dressId, comment.id, setReactions);
  }, [groupId, dressId, comment.id]);

  const counts = REACTION_TYPES.reduce(
    (acc, type) => {
      acc[type] = reactions.filter((r) => r.emojiType === type).length;
      return acc;
    },
    {} as Record<ReactionType, number>
  );

  async function handleReaction(type: ReactionType) {
    await toggleReaction(groupId, dressId, comment.id, currentUserId, type);
  }

  return (
    <div
      className="relative rounded-lg bg-gray-50 p-3"
      onMouseEnter={() => setShowMenu(true)}
      onMouseLeave={() => setShowMenu(false)}
    >
      <div className="mb-1 flex items-center justify-between">
        <span className="text-sm font-medium">{comment.userName}</span>
        <StarRating value={comment.userStars} readonly size="sm" />
      </div>
      <p className="text-sm text-gray-700">{comment.text}</p>

      <div className="mt-2 flex flex-wrap gap-2">
        {REACTION_TYPES.map(
          (type) =>
            counts[type] > 0 && (
              <span key={type} className="rounded-full bg-white px-2 py-0.5 text-xs shadow-sm">
                {REACTION_LABELS[type]} {counts[type]}
              </span>
            )
        )}
      </div>

      {showMenu && (
        <div className="absolute -top-8 left-0 flex gap-1 rounded-lg border bg-white p-1 shadow-md">
          {REACTION_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => handleReaction(type)}
              className={`rounded px-2 py-1 text-xs hover:bg-rose-50 ${
                reactions.some(
                  (r) => r.userId === currentUserId && r.emojiType === type
                )
                  ? "bg-rose-100"
                  : ""
              }`}
            >
              {REACTION_LABELS[type]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function CommentFeed({ groupId, dressId }: CommentFeedProps) {
  const { user, profile } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [userStars, setUserStars] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return subscribeComments(groupId, dressId, setComments);
  }, [groupId, dressId]);

  useEffect(() => {
    if (user) {
      getUserRating(groupId, dressId, user.uid).then(setUserStars);
    }
  }, [groupId, dressId, user]);

  async function handleSubmit() {
    if (!user || !profile || !text.trim()) return;
    if (!userStars) {
      setError("יש לדרג את השמלה לפני כתיבת ביקורת");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await addComment(groupId, dressId, user.uid, profile.name, userStars, text.trim());
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "שגיאה");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <h4 className="mb-3 text-sm font-semibold text-gray-700">ביקורות</h4>
      <div className="flex-1 space-y-3 overflow-y-auto">
        {comments.length === 0 ? (
          <p className="text-sm text-gray-400">אין ביקורות עדיין</p>
        ) : (
          comments.map((c) => (
            <CommentRow
              key={c.id}
              groupId={groupId}
              dressId={dressId}
              comment={c}
              currentUserId={user?.uid || ""}
            />
          ))
        )}
      </div>
      <div className="mt-4 border-t pt-3">
        {error && <p className="mb-1 text-xs text-red-600">{error}</p>}
        {!userStars && (
          <p className="mb-1 text-xs text-amber-600">דרגי את השמלה למעלה לפני כתיבת ביקורת</p>
        )}
        <textarea
          className="mb-2 w-full rounded-lg border px-3 py-2 text-sm"
          rows={2}
          placeholder="כתבי ביקורת..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button onClick={handleSubmit} loading={submitting} disabled={!userStars} className="w-full">
          שליחת ביקורת
        </Button>
      </div>
    </div>
  );
}
