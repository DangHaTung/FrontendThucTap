import { useState, useMemo } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { formatDateTime } from "../../utils/boardUtils";
import type { ExtendedCard } from "../../types/board";
import type { List } from "../../api/lists";
import type { BoardMember } from "../../types/board";

interface CalendarViewProps {
  cards: ExtendedCard[];
  lists: List[];
  boardMembers: BoardMember[];
  onCardClick: (card: ExtendedCard) => void;
}

export default function CalendarView({ cards, lists, boardMembers, onCardClick }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startingDayOfWeek = firstDayOfMonth.getDay();

  const monthNames = [
    "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6",
    "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"
  ];

  const dayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

  const cardsByDate = useMemo(() => {
    const grouped: { [key: string]: ExtendedCard[] } = {};
    cards.forEach(card => {
      if (card.deadline) {
        const deadlineDate = new Date(card.deadline);
        const dateKey = `${deadlineDate.getFullYear()}-${String(deadlineDate.getMonth() + 1).padStart(2, '0')}-${String(deadlineDate.getDate()).padStart(2, '0')}`;
        if (!grouped[dateKey]) {
          grouped[dateKey] = [];
        }
        grouped[dateKey].push(card);
      }
    });
    return grouped;
  }, [cards]);

  const getCardsForDate = (day: number): ExtendedCard[] => {
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return cardsByDate[dateKey] || [];
  };

  const isToday = (day: number): boolean => {
    const today = new Date();
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  const isPastDate = (day: number): boolean => {
    const date = new Date(year, month, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getListName = (listId: string): string => {
    return lists.find(l => l._id === listId)?.title || "Không xác định";
  };

  const getCardColor = (card: ExtendedCard): string => {
    if (card.color) {
      const colorMap: { [key: string]: string } = {
        red: "bg-red-100 border-red-300 text-red-800",
        blue: "bg-blue-100 border-blue-300 text-blue-800",
        green: "bg-green-100 border-green-300 text-green-800",
        yellow: "bg-yellow-100 border-yellow-300 text-yellow-800",
        purple: "bg-purple-100 border-purple-300 text-purple-800",
        orange: "bg-orange-100 border-orange-300 text-orange-800",
      };
      return colorMap[card.color] || "bg-gray-100 border-gray-300 text-gray-800";
    }
    return "bg-white border-gray-200 text-gray-800";
  };

  return (
    <div className="max-w-7xl mx-auto w-full">
      {/* Calendar Header */}
      <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-6 mb-6 border border-white/30">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <CalendarIcon className="text-blue-600" size={28} />
            <h2 className="text-2xl font-bold text-gray-900">
              {monthNames[month]} {year}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={goToPreviousMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Tháng trước"
            >
              <ChevronLeft size={20} className="text-gray-700" />
            </button>
            <button
              onClick={goToToday}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              Hôm nay
            </button>
            <button
              onClick={goToNextMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Tháng sau"
            >
              <ChevronRight size={20} className="text-gray-700" />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {/* Day Names */}
          {dayNames.map((day, index) => (
            <div
              key={index}
              className="text-center font-semibold text-gray-600 py-2 text-sm"
            >
              {day}
            </div>
          ))}

          {/* Empty cells for days before month starts */}
          {Array.from({ length: startingDayOfWeek }).map((_, index) => (
            <div key={`empty-${index}`} className="h-24" />
          ))}

          {/* Days of the month */}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const dayCards = getCardsForDate(day);
            const isCurrentDay = isToday(day);
            const isPast = isPastDate(day);

            return (
              <div
                key={day}
                className={`min-h-24 p-2 rounded-lg border-2 transition-all ${
                  isCurrentDay
                    ? "bg-blue-50 border-blue-400 shadow-md"
                    : isPast
                    ? "bg-gray-50 border-gray-200"
                    : "bg-white border-gray-200 hover:border-blue-300 hover:shadow-sm"
                }`}
              >
                <div
                  className={`text-sm font-semibold mb-1 ${
                    isCurrentDay ? "text-blue-700" : "text-gray-700"
                  }`}
                >
                  {day}
                </div>
                <div className="space-y-1 max-h-20 overflow-y-auto custom-scrollbar">
                  {dayCards.slice(0, 3).map((card) => (
                    <button
                      key={card._id}
                      onClick={() => onCardClick(card)}
                      className={`w-full text-left px-2 py-1 rounded text-xs font-medium border transition-all hover:shadow-md ${getCardColor(card)}`}
                      title={card.title}
                    >
                      <div className="truncate">{card.title}</div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Clock size={10} />
                        <span className="text-xs">
                          {new Date(card.deadline!).toLocaleTimeString('vi-VN', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </button>
                  ))}
                  {dayCards.length > 3 && (
                    <div className="text-xs text-gray-500 px-2 py-1">
                      +{dayCards.length - 3} thêm
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming Cards */}
      <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-6 border border-white/30">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Clock size={20} className="text-blue-600" />
          Thẻ sắp đến hạn
        </h3>
        <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
          {cards
            .filter(card => card.deadline && new Date(card.deadline) >= new Date())
            .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
            .slice(0, 10)
            .map((card) => (
              <button
                key={card._id}
                onClick={() => onCardClick(card)}
                className="w-full text-left p-4 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-200 transition-all hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-1">{card.title}</h4>
                    <p className="text-sm text-gray-600 mb-2">
                      Danh sách: {getListName(card.listId)}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Clock size={14} />
                      <span>{formatDateTime(card.deadline!)}</span>
                    </div>
                  </div>
                  {card.color && (
                    <div
                      className={`w-4 h-4 rounded-full ${getCardColor(card).split(' ')[0]}`}
                      title={card.color}
                    />
                  )}
                </div>
              </button>
            ))}
          {cards.filter(card => card.deadline && new Date(card.deadline) >= new Date()).length === 0 && (
            <div className="text-center py-8 text-gray-500">
              Không có thẻ nào sắp đến hạn
            </div>
          )}
        </div>
      </div>
    </div>
  );
}





