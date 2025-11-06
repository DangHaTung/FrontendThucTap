import type { Board } from "../api/boards";
import type { List } from "../api/lists";
import { cardsApi, type Card } from "../api/cards";
import type { ExtendedCard } from "../types/board";
import { getCardStatus } from "../utils/boardUtils";

const getId = (v: any) => (typeof v === 'object' && v ? (v._id || v.id) : v);

export const canUserSeeCard = (card: Card, board: Board, userId: string | undefined): boolean => {
  if (!userId) return false;
  const ownerId = getId(board.owner);
  const adminIds = Array.isArray(board.admins) ? (board.admins as any[]).map(getId) : [];
  const boardMemberIds = Array.isArray(board.members) ? (board.members as any[]).map(getId) : [];
  const isOwner = ownerId === userId;
  const isAdmin = adminIds.includes(userId);
  const isBoardMember = isOwner || isAdmin || boardMemberIds.includes(userId);
  
  // All board members can see all cards
  // Permission restrictions apply only to edit/delete operations
  if (isBoardMember) return true;

  return false;
};

export const normalizeCard = (raw: Card, checklistProgress: Record<string, { completed: number; total: number }>): ExtendedCard => {
  const labels = Array.isArray(raw.labels) ? raw.labels : [];
  const normalized: ExtendedCard = {
    _id: raw._id,
    title: raw.title,
    description: raw.description,
    listId: raw.listId,
    createdBy: getId(raw.createdBy),
    assignees: Array.isArray(raw.assignees) ? (raw.assignees as any[]).map(getId) : [],
    members: Array.isArray(raw.members) ? (raw.members as any[]).map(getId) : [],
    admins: Array.isArray(raw.admins) ? (raw.admins as any[]).map(getId) : [],
    labels,
    dueDate: raw.dueDate,
    deadline: raw.dueDate ?? null,
    color: labels[0] || undefined,
    position: raw.position,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    isCompleted: getCardStatus(raw._id),
    checklistProgress: checklistProgress[raw._id] || { completed: 0, total: 0 }
  };
  return normalized;
};

export const fetchNormalizedCardsForBoard = async (
  board: Board,
  lists: List[],
  userId: string | undefined,
  checklistProgress: Record<string, { completed: number; total: number }>
): Promise<ExtendedCard[]> => {
  // Fetch each list's cards in parallel
  // Backend already filters cards based on board membership, so all returned cards are visible
  const cardArrays = await Promise.all(
    lists.map((l) => cardsApi.getCardsByList(l._id))
  );
  const allRaw = cardArrays.flat();

  // Backend handles permission filtering - all returned cards are visible to board members
  // Additional frontend filtering only for edge cases (non-board members if any)
  const visible = allRaw.filter((c) => canUserSeeCard(c, board, userId));

  // Normalize
  return visible.map((c) => normalizeCard(c, checklistProgress));
};






