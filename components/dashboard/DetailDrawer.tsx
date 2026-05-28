"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { StarRating } from "@/components/ui/StarRating";
import { Button } from "@/components/ui/Button";
import { RatingBreakdown } from "@/components/dashboard/RatingBreakdown";
import { CommentFeed } from "@/components/dashboard/CommentFeed";
import { Lightbox } from "@/components/dashboard/Lightbox";
import {
  subscribeRatings,
  setRating,
  deleteDress,
  getUserRating,
} from "@/lib/dresses";
import { getGroupMembers, isGroupAdmin } from "@/lib/groups";
import { formatScore } from "@/lib/utils";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Dress, GroupMember, Rating } from "@/types";

interface DetailDrawerProps {
  dress: Dress | null;
  onClose: () => void;
  onDeleted: () => void;
}

export function DetailDrawer({ dress, onClose, onDeleted }: DetailDrawerProps) {
  const { user } = useAuth();
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [myRating, setMyRating] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!dress || !user) return;

    const unsub = subscribeRatings(dress.groupId, dress.id, setRatings);
    getGroupMembers(dress.groupId).then(setMembers);
    getUserRating(dress.groupId, dress.id, user.uid).then((r) => setMyRating(r || 0));

    Promise.all([
      isGroupAdmin(dress.groupId, user.uid),
    ]).then(([admin]) => {
      setCanDelete(admin || dress.uploadedBy === user.uid);
    });

    return unsub;
  }, [dress, user]);

  if (!dress) {
    return (
      <aside className="flex h-full w-96 items-center justify-center border-r border-rose-100 bg-gray-50/50 p-6 text-gray-400">
        בחרי שמלה לצפייה בפרטים
      </aside>
    );
  }

  async function handleRate(stars: number) {
    if (!user) return;
    setMyRating(stars);
    await setRating(dress.groupId, dress.id, user.uid, stars);
  }

  async function handleDelete() {
    if (!confirm("למחוק את השמלה?")) return;
    setDeleting(true);
    try {
      await deleteDress(dress.groupId, dress.id, dress.imageUrl);
      onDeleted();
      onClose();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <aside className="flex h-full w-96 flex-col border-r border-rose-100 bg-white">
      <div className="flex items-center justify-between border-b p-3">
        <h3 className="font-semibold text-rose-700">פרטי שמלה</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div
          className="relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-lg bg-gray-100"
          onDoubleClick={() => setLightbox(true)}
          title="לחיצה כפולה להגדלה"
        >
          <Image
            src={dress.imageUrl}
            alt={dress.description || "שמלה"}
            fill
            className="object-cover"
            sizes="384px"
          />
        </div>

        {dress.description && (
          <p className="text-sm text-gray-600">{dress.description}</p>
        )}

        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-amber-500">
              {dress.averageScore > 0 ? formatScore(dress.averageScore) : "—"}
            </span>
            <span className="mr-2 text-sm text-gray-500">
              ({dress.voterCount} מצביעים)
            </span>
          </div>
        </div>

        <div>
          <p className="mb-1 text-sm font-medium text-gray-700">הדירוג שלך:</p>
          <StarRating value={myRating} onChange={handleRate} />
        </div>

        <RatingBreakdown members={members} ratings={ratings} />
        <CommentFeed groupId={dress.groupId} dressId={dress.id} />

        {canDelete && (
          <Button variant="danger" onClick={handleDelete} loading={deleting} className="w-full">
            מחיקת שמלה
          </Button>
        )}
      </div>

      {lightbox && (
        <Lightbox
          imageUrl={dress.imageUrl}
          alt={dress.description || "שמלה"}
          onClose={() => setLightbox(false)}
        />
      )}
    </aside>
  );
}
