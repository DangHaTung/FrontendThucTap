import { useMemo } from "react";
import { LayoutDashboard, CheckCircle2, Clock, AlertCircle, Users, TrendingUp, Target, PlayCircle, PauseCircle } from "lucide-react";
import type { ExtendedCard } from "../../types/board";
import type { List } from "../../api/lists";
import type { BoardMember } from "../../types/board";
import type { Board } from "../../api/boards";

interface DashboardViewProps {
  cards: ExtendedCard[];
  lists: List[];
  board: Board | null;
  boardMembers: BoardMember[];
}

export default function DashboardView({ cards, lists, board, boardMembers }: DashboardViewProps) {
  const stats = useMemo(() => {
    const toDate = (v?: string | null) => (v ? new Date(v) : null);
    const totalCards = cards.length;
    const completedCards = cards.filter(c => !!c.isCompleted).length;
    const inProgressCards = cards.filter(c => !c.isCompleted && ((c.checklistProgress?.total ?? 0) > 0) && ((c.checklistProgress?.completed ?? 0) > 0)).length;
    const pendingCards = totalCards - completedCards - inProgressCards;
    const cardsWithDeadlines = cards.filter(c => !!toDate(c.deadline || c.dueDate)).length;
    const overdueCards = cards.filter(c => {
      const d = toDate(c.deadline || c.dueDate);
      if (!d || c.isCompleted) return false;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return d < today;
    }).length;
    const todayCards = cards.filter(c => {
      const d = toDate(c.deadline || c.dueDate);
      if (!d) return false;
      const today = new Date();
      return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
    }).length;
    const upcomingCards = cards.filter(c => {
      const d = toDate(c.deadline || c.dueDate);
      if (!d || c.isCompleted) return false;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const diff = d.getTime() - today.getTime();
      return d > today && diff <= 7 * 24 * 60 * 60 * 1000;
    }).length;

    const completionRate = totalCards > 0 ? (completedCards / totalCards) * 100 : 0;

    return {
      totalCards,
      completedCards,
      inProgressCards,
      pendingCards,
      cardsWithDeadlines,
      overdueCards,
      todayCards,
      upcomingCards,
      completionRate,
    };
  }, [cards]);

  const cardsByList = useMemo(() => {
    const grouped: { [key: string]: ExtendedCard[] } = {};
    cards.forEach(card => {
      if (!grouped[card.listId]) grouped[card.listId] = [];
      grouped[card.listId].push(card);
    });
    return grouped;
  }, [cards]);

  const getListName = (listId: string): string => {
    return lists.find(l => l._id === listId)?.title || "Không xác định";
  };

  const StatCard = ({ icon, title, value, color, bgColor }: {
    icon: JSX.Element;
    title: string;
    value: number | string;
    color: string;
    bgColor: string;
  }) => (
    <div className={`${bgColor} rounded-xl p-6 border-2 ${color.replace('text-', 'border-')} shadow-lg`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`${color}`}>
          {icon}
        </div>
        <div className={`text-3xl font-bold ${color}`}>{value}</div>
      </div>
      <h3 className="font-semibold text-gray-700">{title}</h3>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto w-full space-y-6">
      {/* Header */}
      <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-6 border border-white/30">
        <div className="flex items-center gap-3 mb-2">
          <LayoutDashboard className="text-blue-600" size={28} />
          <h2 className="text-2xl font-bold text-gray-900">Bảng điều khiển</h2>
        </div>
        <p className="text-gray-600">Tổng quan về tiến độ và thống kê của bảng</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Target size={24} />}
          title="Tổng số thẻ"
          value={stats.totalCards}
          color="text-blue-600"
          bgColor="bg-blue-50"
        />
        <StatCard
          icon={<CheckCircle2 size={24} />}
          title="Đã hoàn thành"
          value={stats.completedCards}
          color="text-green-600"
          bgColor="bg-green-50"
        />
        <StatCard
          icon={<PlayCircle size={24} />}
          title="Đang thực hiện"
          value={stats.inProgressCards}
          color="text-yellow-600"
          bgColor="bg-yellow-50"
        />
        <StatCard
          icon={<PauseCircle size={24} />}
          title="Chờ bắt đầu"
          value={stats.pendingCards}
          color="text-gray-600"
          bgColor="bg-gray-100"
        />
      </div>

      {/* Progress Section */}
      <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-6 border border-white/30">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <TrendingUp size={20} className="text-blue-600" />
          Tiến độ hoàn thành
        </h3>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Tỷ lệ hoàn thành</span>
              <span className="text-sm font-bold text-gray-900">{stats.completionRate.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-gradient-to-r from-blue-500 to-green-500 h-4 rounded-full transition-all duration-500"
                style={{ width: `${stats.completionRate}%` }}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.cardsWithDeadlines}</div>
              <div className="text-sm text-gray-600">Có hạn chót</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{stats.todayCards}</div>
              <div className="text-sm text-gray-600">Hôm nay</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.upcomingCards}</div>
              <div className="text-sm text-gray-600">Tuần này</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{stats.overdueCards}</div>
              <div className="text-sm text-gray-600">Quá hạn</div>
            </div>
          </div>
        </div>
      </div>

      {/* Cards by List */}
      <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-6 border border-white/30">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Target size={20} className="text-blue-600" />
          Thẻ theo danh sách
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(cardsByList).map(([listId, listCards]) => {
            const listName = getListName(listId);
            const completed = listCards.filter(c => !!c.isCompleted).length;
            const inProgress = listCards.filter(c => !c.isCompleted && ((c.checklistProgress?.total ?? 0) > 0) && ((c.checklistProgress?.completed ?? 0) > 0)).length;
            const total = listCards.length;
            const rate = total > 0 ? (completed / total) * 100 : 0;

            return (
              <div
                key={listId}
                className="p-4 bg-gray-50 rounded-xl border border-gray-200 hover:shadow-md transition-all"
              >
                <h4 className="font-semibold text-gray-900 mb-2">{listName}</h4>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">
                    {completed}/{total} hoàn thành · {inProgress} đang làm
                  </span>
                  <span className="text-sm font-bold text-gray-900">{rate.toFixed(0)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-400 to-green-400 h-2 rounded-full transition-all"
                    style={{ width: `${rate}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        {Object.keys(cardsByList).length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Target size={48} className="mx-auto mb-4 opacity-50" />
            <p>Chưa có thẻ nào trong bảng</p>
          </div>
        )}
      </div>

      {/* Board Info */}
      <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-6 border border-white/30">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Users size={20} className="text-blue-600" />
          Thông tin bảng
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-sm text-gray-600 mb-1">Tổng số danh sách</div>
            <div className="text-2xl font-bold text-gray-900">{lists.length}</div>
          </div>
          <div>
            <div className="text-sm text-gray-600 mb-1">Tổng số thẻ</div>
            <div className="text-2xl font-bold text-gray-900">{stats.totalCards}</div>
          </div>
          <div>
            <div className="text-sm text-gray-600 mb-1">Thành viên</div>
            <div className="text-2xl font-bold text-gray-900">{boardMembers.length}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
