"use client";

import { useEffect, useState } from "react";
import { StarRating } from "@/components/ui/StarRating";
import { Button } from "@/components/ui/Button";
import {
  subscribeComments,
  subscribeReactions,
  addComment,
  updateComment,
  deleteComment,
  toggleReaction,
  getUserRating,
  setRating,
  removeRating,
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
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.text);
  const [editStars, setEditStars] = useState(comment.userStars);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isOwn = comment.userId === currentUserId;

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

  function startEdit() {
    setEditText(comment.text);
    setEditStars(comment.userStars);
    setEditing(true);
  }

  async function handleSaveEdit() {
    if (!editText.trim()) return;
    setSaving(true);
    try {
      await updateComment(groupId, dressId, comment.id, editText.trim(), editStars);
      await setRating(groupId, dressId, comment.userId, editStars);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm("למחוק את חוות הדעת שלך?")) return;
    setDeleting(true);
    try {
      await deleteComment(groupId, dressId, comment.id);
      await removeRating(groupId, dressId, comment.userId);
    } finally {
      setDeleting(false);
    }
  }

  if (editing) {
    return (
      <div className="rounded-2xl bg-white/90 p-3 shadow-soft ring-1 ring-rose-200">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-sm font-bold">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-rose-400 to-grape-400 text-[0.7rem] text-white">
              {comment.userName?.[0] || "?"}
            </span>
            {comment.userName}
          </span>
          <StarRating value={editStars} onChange={setEditStars} size="sm" />
        </div>
        <textarea
          className="mb-2 w-full rounded-2xl border border-rose-100 bg-white px-3 py-2 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100"
          rows={2}
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          autoFocus
        />
        <div className="flex gap-2">
          <Button
            onClick={handleSaveEdit}
            loading={saving}
            disabled={!editText.trim()}
            className="flex-1"
          >
            שמירה
          </Button>
          <Button
            variant="ghost"
            onClick={() => setEditing(false)}
            className="flex-1"
          >
            ביטול
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative rounded-2xl bg-white/80 p-3 shadow-soft"
      onMouseEnter={() => setShowMenu(true)}
      onMouseLeave={() => setShowMenu(false)}
    >
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-sm font-bold">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-rose-400 to-grape-400 text-[0.7rem] text-white">
            {comment.userName?.[0] || "?"}
          </span>
          {comment.userName}
        </span>
        <div className="flex items-center gap-1.5">
          <StarRating value={comment.userStars} readonly size="sm" />
          {isOwn && (
            <div className="flex items-center gap-1">
              <button
                onClick={startEdit}
                className="grid h-7 w-7 place-items-center rounded-full bg-rose-50 text-sm text-rose-500 shadow-sm transition-colors hover:bg-rose-100 hover:text-rose-700"
                aria-label="עריכת חוות הדעת שלך"
                title="עריכה"
              >
                ✏️
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="grid h-7 w-7 place-items-center rounded-full bg-rose-50 text-sm text-rose-500 shadow-sm transition-colors hover:bg-rose-600 hover:text-white disabled:opacity-50"
                aria-label="מחיקת חוות הדעת שלך"
                title="מחיקה"
              >
                🗑️
              </button>
            </div>
          )}
        </div>
      </div>
      <p className="text-sm text-ink/70">{comment.text}</p>

      <div className="mt-2 flex flex-wrap gap-2">
        {REACTION_TYPES.map(
          (type) =>
            counts[type] > 0 && (
              <span
                key={type}
                className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold shadow-sm"
              >
                {REACTION_LABELS[type]} {counts[type]}
              </span>
            )
        )}
      </div>

      {showMenu && (
        <div className="absolute -top-9 left-0 z-10 flex gap-1 rounded-2xl border border-rose-100 bg-white p-1 shadow-soft">
          {REACTION_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => handleReaction(type)}
              className={`rounded-xl px-2 py-1 text-xs transition-colors hover:bg-rose-50 ${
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

  async function handleRate(stars: number) {
    if (!user) return;
    setUserStars(stars);
    setError("");
    await setRating(groupId, dressId, user.uid, stars);
  }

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

  const myComment = comments.find((c) => c.userId === user?.uid);
  const otherComments = comments.filter((c) => c.userId !== user?.uid);
  const orderedComments = myComment ? [myComment, ...otherComments] : otherComments;

  return (
    <div className="flex flex-col gap-3">
      {/* Compose card — rate + write a review (one per user); hidden once reviewed */}
      {user && profile && !myComment && (
        <div className="rounded-2xl bg-white/90 p-3 shadow-soft ring-1 ring-rose-200">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-bold">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-rose-400 to-grape-400 text-[0.7rem] text-white">
                {profile.name?.[0] || "?"}
              </span>
              הדירוג שלך
            </span>
            <StarRating value={userStars ?? 0} onChange={handleRate} size="sm" />
          </div>
          <textarea
            className="mb-2 w-full rounded-2xl border border-rose-100 bg-white px-3 py-2 text-sm focus:border-rose-400 focus:outline-none focus:ring-2 focus:ring-rose-100"
            rows={2}
            placeholder="כתבי חוות דעת..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {error && <p className="mb-1 text-xs font-medium text-red-600">{error}</p>}
          {!userStars && (
            <p className="mb-1 text-xs font-medium text-amber-600">
              דרגי את השמלה לפני כתיבת חוות דעת
            </p>
          )}
          <Button onClick={handleSubmit} loading={submitting} disabled={!userStars} className="w-full">
            הוסיפי חוות דעת
          </Button>
        </div>
      )}

      <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-600">
        כל חוות הדעת
      </h4>
      <div className="space-y-3">
        {orderedComments.length === 0 ? (
          <p className="rounded-2xl bg-white/60 px-3 py-4 text-center text-sm text-ink/40">
            אין חוות דעת עדיין — היי הראשונה 💬
          </p>
        ) : (
          orderedComments.map((c) => (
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
    </div>
  );
}
