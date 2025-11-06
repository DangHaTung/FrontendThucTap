import { useMemo, useState } from "react";
import { Check, Clock, Edit3, ListChecks, User, ArrowUpDown } from "lucide-react";
import type { ExtendedCard, BoardMember } from "../../types/board";
import type { List } from "../../api/lists";
import { cardsApi } from "../../api/cards";
import { getCardStatus } from "../../utils/boardUtils";

type SortKey = "title" | "list" | "due" | "status" | "assignees";

interface TableViewProps {
  cards: ExtendedCard[];
  lists: List[];
  boardMembers: BoardMember[];
  onCardClick?: (card: ExtendedCard) => void;
  setCards: (cards: ExtendedCard[]) => void;
}

export default function TableView({ cards, lists, boardMembers, onCardClick, setCards }: TableViewProps) {
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("due");
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const listNameById = useMemo(() => {
    const map: Record<string, string> = {};
    lists.forEach(l => { map[l._id] = l.title; });
    return map;
  }, [lists]);

  const sortedCards = useMemo(() => {
    const data = [...cards];
    data.sort((a, b) => {
      switch (sortKey) {
        case "title":
          return (a.title || "").localeCompare(b.title || "");
        case "list":
          return (listNameById[a.listId] || "").localeCompare(listNameById[b.listId] || "");
        case "due": {
          const da = a.deadline || a.dueDate || "";
          const db = b.deadline || b.dueDate || "";
          return (da || "").localeCompare(db || "");
        }
        case "status":
          return Number(!!a.isCompleted) - Number(!!b.isCompleted);
        case "assignees":
          return (a.assignees?.length || 0) - (b.assignees?.length || 0);
        default:
          return 0;
      }
    });
    if (!sortAsc) data.reverse();
    return data;
  }, [cards, sortKey, sortAsc, listNameById]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  const startEditTitle = (card: ExtendedCard) => {
    setEditingCardId(card._id);
    setEditingTitle(card.title);
  };

  const saveTitle = async (card: ExtendedCard) => {
    const newTitle = editingTitle.trim();
    setEditingCardId(null);
    if (!newTitle || newTitle === card.title) return;
    const updated = await cardsApi.updateCard(card._id, { title: newTitle });
    setCards(cards.map(c => c._id === card._id ? { ...c, title: updated.title } : c));
  };

  const saveDue = async (card: ExtendedCard, value: string) => {
    await cardsApi.updateCard(card._id, { dueDate: value });
    setCards(cards.map(c => c._id === card._id ? { ...c, dueDate: value, deadline: value } : c));
  };

  const toggleCompleted = async (card: ExtendedCard) => {
    const next = !card.isCompleted;
    // persist completion flag in client storage
    getCardStatus(card._id, next);
    setCards(cards.map(c => c._id === card._id ? { ...c, isCompleted: next } : c));
  };

  const toInputDateTime = (value?: string | null) => {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  return (
    <div className="max-w-7xl mx-auto w-full bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/30 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-gray-700">
            <tr>
              <th className="text-left px-4 py-3 cursor-pointer" onClick={() => toggleSort("title")}>Tiêu đề <ArrowUpDown className="inline ml-1" size={14} /></th>
              <th className="text-left px-4 py-3 cursor-pointer" onClick={() => toggleSort("list")}>Danh sách <ArrowUpDown className="inline ml-1" size={14} /></th>
              <th className="text-left px-4 py-3 cursor-pointer" onClick={() => toggleSort("assignees")}>Người phụ trách <ArrowUpDown className="inline ml-1" size={14} /></th>
              <th className="text-left px-4 py-3 cursor-pointer" onClick={() => toggleSort("due")}>Hạn chót <ArrowUpDown className="inline ml-1" size={14} /></th>
              <th className="text-left px-4 py-3 cursor-pointer" onClick={() => toggleSort("status")}>Trạng thái <ArrowUpDown className="inline ml-1" size={14} /></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sortedCards.map((card) => (
              <tr key={card._id} className="hover:bg-blue-50">
                <td className="px-4 py-2">
                  {editingCardId === card._id ? (
                    <input
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onBlur={() => saveTitle(card)}
                      onKeyDown={(e) => { if (e.key === 'Enter') saveTitle(card); if (e.key==='Escape') setEditingCardId(null); }}
                      className="w-full px-2 py-1 border rounded"
                      autoFocus
                    />
                  ) : (
                    <button className="text-left w-full" onDoubleClick={() => startEditTitle(card)} onClick={() => onCardClick?.(card)}>
                      {card.title}
                    </button>
                  )}
                </td>
                <td className="px-4 py-2 text-gray-600">{listNameById[card.listId] || "—"}</td>
                <td className="px-4 py-2 text-gray-700 flex items-center gap-1">
                  <User size={14} className="text-gray-400" />
                  {(card.assignees?.length || 0)}
                </td>
                <td className="px-4 py-2">
                  <input
                    type="datetime-local"
                    value={toInputDateTime(card.deadline || card.dueDate || null)}
                    onChange={(e) => saveDue(card, e.target.value)}
                    className="px-2 py-1 border rounded"
                  />
                </td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => toggleCompleted(card)}
                    className={`px-2 py-1 rounded text-xs font-semibold inline-flex items-center gap-1 ${card.isCompleted ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}
                  >
                    {card.isCompleted ? <Check size={14}/> : <Clock size={14}/>} {card.isCompleted ? 'Hoàn thành' : 'Đang làm'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


