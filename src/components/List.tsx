import React from "react";
import { Plus, X, Trash2 } from "lucide-react";
import Card from "./Card";
import type { ExtendedCard, BoardMember, List } from "../types/board";

interface ListProps {
  list: List;
  cards: ExtendedCard[];
  boardMembers: BoardMember[];
  editingList: string | null;
  editingListTitle: string;
  showNewCard: string | null;
  newCardTitle: string;
  onUpdateListTitle: (listId: string) => void;
  onDeleteList: (listId: string) => void;
  onSetEditingList: (listId: string) => void;
  onSetEditingListTitle: (title: string) => void;
  onSetEditingListNull: () => void;
  onOpenCardDetail: (card: ExtendedCard) => Promise<void>;
  onDeleteCard: (cardId: string) => void;
  onDragStart: (e: React.DragEvent, card: ExtendedCard, listId: string) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, targetListId: string) => void;
  onSetShowNewCard: (listId: string | null) => void;
  onSetNewCardTitle: (title: string) => void;
  onAddCard: (listId: string) => void;
}

export default function List({
  list,
  cards,
  boardMembers,
  editingList,
  editingListTitle,
  showNewCard,
  newCardTitle,
  onUpdateListTitle,
  onDeleteList,
  onSetEditingList,
  onSetEditingListTitle,
  onSetEditingListNull,
  onOpenCardDetail,
  onDeleteCard,
  onDragStart,
  onDragOver,
  onDrop,
  onSetShowNewCard,
  onSetNewCardTitle,
  onAddCard
}: ListProps) {
  const listCards = cards.filter((c) => c.listId === list._id);

  return (
    <div
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, list._id)}
      className="w-80 flex-shrink-0 bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20"
    >
      <div className="px-5 py-4 border-b border-white/20 flex items-center justify-between">
        {editingList === list._id ? (
          <input
            value={editingListTitle}
            onChange={(e) => onSetEditingListTitle(e.target.value)}
            onBlur={() => onUpdateListTitle(list._id)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onUpdateListTitle(list._id);
              if (e.key === "Escape") onSetEditingListNull();
            }}
            className="flex-1 text-base font-bold border-2 border-blue-400 rounded-xl px-4 py-2 outline-none bg-white"
            autoFocus
          />
        ) : (
          <h3
            onClick={() => {
              onSetEditingList(list._id);
              onSetEditingListTitle(list.title);
            }}
            className="flex-1 font-bold text-white text-base cursor-pointer hover:bg-white/10 px-4 py-2 rounded-xl transition-colors drop-shadow-lg"
          >
            {list.title}
          </h3>
        )}
        <button
          onClick={() => onDeleteList(list._id)}
          className="text-white/70 hover:text-white hover:bg-red-500/20 p-2 rounded-xl transition-all"
          title="Lưu trữ danh sách"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <div className="p-4 space-y-3 max-h-[calc(100vh-240px)] overflow-y-auto custom-scrollbar">
        {listCards.map((card) => (
          <Card
            key={card._id}
            card={card}
            boardMembers={boardMembers}
            onOpenCardDetail={onOpenCardDetail}
            onDeleteCard={onDeleteCard}
            onDragStart={onDragStart}
          />
        ))}

        {showNewCard === list._id ? (
          <div className="bg-white rounded-2xl shadow-lg p-4">
            <textarea
              value={newCardTitle}
              onChange={(e) => onSetNewCardTitle(e.target.value)}
              placeholder="Nhập tiêu đề thẻ..."
              className="w-full text-base border-none outline-none resize-none font-medium"
              rows={2}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  onAddCard(list._id);
                }
                if (e.key === "Escape") {
                  onSetShowNewCard(null);
                  onSetNewCardTitle("");
                }
              }}
            />
            <div className="flex items-center space-x-2 mt-3">
              <button
                onClick={() => onAddCard(list._id)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-xl transition-colors font-semibold shadow-lg"
              >
                Thêm thẻ
              </button>
              <button
                onClick={() => {
                  onSetShowNewCard(null);
                  onSetNewCardTitle("");
                }}
                className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-xl transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => onSetShowNewCard(list._id)}
            className="w-full flex items-center justify-center space-x-2 px-4 py-3 text-white/80 hover:text-white hover:bg-white/10 rounded-xl text-base transition-all font-medium"
          >
            <Plus size={18} />
            <span>Thêm thẻ</span>
          </button>
        )}
      </div>
    </div>
  );
}
