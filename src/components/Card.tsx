import React from "react";
import { X, Clock, CheckCircle2, AlertCircle, Tag} from "lucide-react";
import type { ExtendedCard, BoardMember } from "../types/board";

interface CardProps {
  card: ExtendedCard;
  boardMembers: BoardMember[];
  onOpenCardDetail: (card: ExtendedCard) => Promise<void>;
  onDeleteCard: (cardId: string) => void;
  onDragStart: (e: React.DragEvent, card: ExtendedCard, listId: string) => void;
}

// Utility Functions
const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

const getDeadlineStatus = (deadline?: string, isCompleted?: boolean) => {
  if (isCompleted) {
    return { 
      status: "completed", 
      text: "Đã hoàn thành",
      color: "text-green-700", 
      bgColor: "bg-green-100", 
      icon: <CheckCircle2 size={12} /> 
    };
  }
  
  if (!deadline) return null;
  
  const deadlineDate = new Date(deadline);
  const diffHours = (deadlineDate.getTime() - Date.now()) / (1000 * 60 * 60);
  
  if (diffHours < 0) {
    return { 
      status: "overdue", 
      text: "Quá hạn",
      color: "text-red-700", 
      bgColor: "bg-red-100", 
      icon: <AlertCircle size={12} /> 
    };
  }
  if (diffHours < 24) {
    return { 
      status: "urgent", 
      text: "Gấp",
      color: "text-orange-700", 
      bgColor: "bg-orange-100", 
      icon: <Clock size={12} /> 
    };
  }
  if (diffHours < 72) {
    return { 
      status: "soon", 
      text: "Sắp đến hạn",
      color: "text-yellow-700", 
      bgColor: "bg-yellow-100", 
      icon: <Clock size={12} /> 
    };
  }
  return { 
    status: "normal", 
    text: "Bình thường",
    color: "text-blue-700", 
    bgColor: "bg-blue-100", 
    icon: <Clock size={12} /> 
  };
};

export default function Card({ card, boardMembers, onOpenCardDetail, onDeleteCard, onDragStart }: CardProps) {
  const deadlineStatus = getDeadlineStatus(card.dueDate ?? undefined, card.isCompleted);
  const cardColor = card.labels?.[0];
  
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, card, card.listId)}
      onClick={() => onOpenCardDetail(card)}
      className={`bg-white rounded-2xl shadow-lg hover:shadow-2xl p-4 cursor-pointer group relative transition-all hover:scale-[1.02] ${
        card.isCompleted ? 'opacity-80' : ''
      }`}
      style={cardColor ? { borderLeft: `10px solid ${cardColor}` } : {}}
    >
      <h4 className={`text-base text-gray-800 font-semibold pr-8 leading-snug mb-2 ${
        card.isCompleted ? 'line-through text-gray-500' : ''
      }`}>
        {card.title}
      </h4>
      
      {card.isCompleted && (
        <div className="mb-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-700 bg-green-100 px-2.5 py-1 rounded-lg">
            <CheckCircle2 size={12} />
            Đã hoàn thành
          </span>
        </div>
      )}
      
      <div className="flex items-center gap-2 flex-wrap">
        {card.description && (
          <span className="text-xs text-gray-600 flex items-center gap-1.5 bg-gray-100 px-2.5 py-1 rounded-lg font-medium">
            <Tag size={11} />
            Mô tả
          </span>
        )}
        
        {deadlineStatus && !card.isCompleted && (
          <span className={`text-xs flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold shadow-sm ${deadlineStatus.bgColor} ${deadlineStatus.color}`}>
            {deadlineStatus.icon}
            {card.dueDate && formatDateTime(card.dueDate)}
          </span>
        )}
        
        {/* Checklist Progress - Hiển thị khi có checklist (total > 0), kể cả 0/7 */}
        {card.checklistProgress && card.checklistProgress.total > 0 && (
          <span className={`text-xs flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold shadow-sm ${
            card.checklistProgress.completed === card.checklistProgress.total
              ? 'bg-green-100 text-green-700' // Màu xanh khi hoàn thành 100%
              : 'bg-gray-100 text-gray-600'   // Màu trắng/xám khi chưa hoàn thành hết (kể cả 0/7)
          }`}>
            <CheckCircle2 size={11} />
            {card.checklistProgress.completed}/{card.checklistProgress.total}
          </span>
        )}
        
        {/* Assignee avatars */}
        {card.assignees && card.assignees.length > 0 && (
          <div className="ml-auto flex -space-x-2">
            {card.assignees.slice(0, 3).map((uid) => {
              const member = boardMembers.find((m) => m._id === uid);
              const initials = (member?.username || member?.email || 'U').charAt(0).toUpperCase();
              return (
                <div key={uid} className="w-6 h-6 rounded-full ring-2 ring-white overflow-hidden bg-gray-200 flex items-center justify-center text-[10px] font-bold text-gray-700">
                  {member?.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={member.avatar} alt={member.username || ''} className="w-full h-full object-cover" />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
              );
            })}
            {card.assignees.length > 3 && (
              <div className="w-6 h-6 rounded-full ring-2 ring-white bg-gray-300 text-[10px] font-semibold flex items-center justify-center text-gray-700">
                +{card.assignees.length - 3}
              </div>
            )}
          </div>
        )}
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onDeleteCard(card._id);
        }}
        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 text-red-500 hover:text-white hover:bg-red-500 p-1.5 rounded-lg transition-all shadow-lg"
        title="Lưu trữ thẻ"
      >
        <X size={16} />
      </button>
    </div>
  );
}
