import { useMemo } from "react";
import { GitBranch, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { formatDateTime } from "../../utils/boardUtils";
import type { ExtendedCard } from "../../types/board";
import type { List } from "../../api/lists";
import type { BoardMember } from "../../types/board";

interface TimelineViewProps {
  cards: ExtendedCard[];
  lists: List[];
  boardMembers: BoardMember[];
  onCardClick: (card: ExtendedCard) => void;
}

export default function TimelineView({ cards, lists, boardMembers, onCardClick }: TimelineViewProps) {
  const getListName = (listId: string): string => {
    return lists.find(l => l._id === listId)?.title || "Không xác định";
  };

  const cardsWithDeadlines = useMemo(() => {
    return cards
      .filter(card => card.deadline || card.dueDate)
      .sort((a, b) => {
        const dateA = new Date((a.deadline || a.dueDate)!);
        const dateB = new Date((b.deadline || b.dueDate)!);
        return dateA.getTime() - dateB.getTime();
      });
  }, [cards]);

  const cardsByDate = useMemo(() => {
    const grouped: { [key: string]: ExtendedCard[] } = {};
    cardsWithDeadlines.forEach(card => {
      const deadlineDate = new Date((card.deadline || card.dueDate)!);
      const dateKey = deadlineDate.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(card);
    });
    return grouped;
  }, [cardsWithDeadlines]);

  const isOverdue = (deadline: string): boolean => {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return deadlineDate < today;
  };

  const isToday = (deadline: string): boolean => {
    const deadlineDate = new Date(deadline);
    const today = new Date();
    return (
      deadlineDate.getDate() === today.getDate() &&
      deadlineDate.getMonth() === today.getMonth() &&
      deadlineDate.getFullYear() === today.getFullYear()
    );
  };

  const getCardStatus = (card: ExtendedCard): { icon: JSX.Element; color: string; text: string } => {
    if (card.isCompleted) {
      return {
        icon: <CheckCircle2 size={16} />,
        color: "text-green-600 bg-green-100",
        text: "Hoàn thành"
      };
    }
    if (card.deadline && isOverdue(card.deadline) && !card.isCompleted) {
      return {
        icon: <AlertCircle size={16} />,
        color: "text-red-600 bg-red-100",
        text: "Quá hạn"
      };
    }
    if (card.deadline && isToday(card.deadline)) {
      return {
        icon: <Clock size={16} />,
        color: "text-yellow-600 bg-yellow-100",
        text: "Hôm nay"
      };
    }
    // Differentiate in-progress vs pending
    const completed = card.checklistProgress?.completed ?? 0;
    const total = card.checklistProgress?.total ?? 0;
    if (!card.isCompleted && total > 0 && completed > 0) {
      return {
        icon: <Clock size={16} />,
        color: "text-blue-600 bg-blue-100",
        text: "Đang thực hiện"
      };
    }
    return {
      icon: <Clock size={16} />,
      color: "text-gray-700 bg-gray-100",
      text: "Chờ bắt đầu"
    };
  };

  const getCardColor = (card: ExtendedCard): string => {
    if (card.color) {
      const colorMap: { [key: string]: string } = {
        red: "border-red-300 bg-red-50",
        blue: "border-blue-300 bg-blue-50",
        green: "border-green-300 bg-green-50",
        yellow: "border-yellow-300 bg-yellow-50",
        purple: "border-purple-300 bg-purple-50",
        orange: "border-orange-300 bg-orange-50",
      };
      return colorMap[card.color] || "border-gray-300 bg-gray-50";
    }
    return "border-gray-300 bg-white";
  };

  return (
    <div className="max-w-7xl mx-auto w-full">
      <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-6 border border-white/30">
        <div className="flex items-center gap-3 mb-6">
          <GitBranch className="text-blue-600" size={28} />
          <h2 className="text-2xl font-bold text-gray-900">Dòng thời gian</h2>
        </div>

        {Object.keys(cardsByDate).length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Clock size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">Chưa có thẻ nào có hạn chót</p>
            <p className="text-sm mt-2">Thêm hạn chót cho thẻ để xem chúng trong dòng thời gian</p>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline */}
            {Object.entries(cardsByDate).map(([dateKey, dateCards], index) => {
              const isLast = index === Object.keys(cardsByDate).length - 1;
              const firstCardDeadline = (dateCards[0].deadline || dateCards[0].dueDate)!;
              const isDateOverdue = isOverdue(firstCardDeadline);
              const isDateToday = isToday(firstCardDeadline);

              return (
                <div key={dateKey} className="relative pb-8">
                  {/* Timeline Line */}
                  {!isLast && (
                    <div className="absolute left-6 top-12 bottom-0 w-0.5 bg-gray-300" />
                  )}

                  {/* Date Header */}
                  <div className="flex items-center gap-4 mb-4">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white shadow-lg ${
                        isDateOverdue
                          ? "bg-red-500"
                          : isDateToday
                          ? "bg-yellow-500"
                          : "bg-blue-500"
                      }`}
                    >
                      {new Date(firstCardDeadline).getDate()}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{dateKey}</h3>
                      <p className="text-sm text-gray-500">
                        {dateCards.length} {dateCards.length === 1 ? "thẻ" : "thẻ"}
                      </p>
                    </div>
                  </div>

                  {/* Cards for this date */}
                  <div className="ml-16 space-y-3">
                    {dateCards.map((card) => {
                      const status = getCardStatus(card);
                      return (
                        <button
                          key={card._id}
                          onClick={() => onCardClick(card)}
                          className={`w-full text-left p-4 rounded-xl border-2 transition-all hover:shadow-lg ${getCardColor(card)}`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="font-semibold text-gray-900">{card.title}</h4>
                                <span
                                  className={`px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 ${status.color}`}
                                >
                                  {status.icon}
                                  {status.text}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">
                                Danh sách: {getListName(card.listId)}
                              </p>
                              <div className="flex items-center gap-2 text-sm text-gray-500">
                                <Clock size={14} />
                                <span>{formatDateTime((card.deadline || card.dueDate)!)}</span>
                              </div>
                              {card.description && (
                                <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                                  {card.description}
                                </p>
                              )}
                            </div>
                            {card.color && (
                              <div
                                className={`w-6 h-6 rounded-full border-2 ${getCardColor(card).split(' ')[0]} border-current`}
                                title={card.color}
                              />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
