import React from "react";
import { Plus, Trash2, Users, Clock, Crown, UserPlus } from "lucide-react";
import { type Board } from "../api/boards";

interface ExtendedBoard extends Board {
  backgroundColor?: string;
  backgroundImage?: string;
}

interface BoardSectionProps {
  title: string;
  boards: ExtendedBoard[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onCreateBoard?: () => void;
  onOpenBoard: (board: ExtendedBoard) => void;
  onDeleteBoard?: (boardId: string, e: React.MouseEvent) => void;
  showCreateButton?: boolean;
  emptyMessage: string;
  emptyDescription: string;
  isOwnedSection?: boolean;
}

const BACKGROUND_COLORS = [
  { name: "Ocean Blue", value: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" },
  { name: "Sunset", value: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)" },
  { name: "Fresh Mint", value: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)" },
  { name: "Green Garden", value: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)" },
  { name: "Pink Dream", value: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)" },
  { name: "Deep Space", value: "linear-gradient(135deg, #30cfd0 0%, #330867 100%)" },
  { name: "Soft Cloud", value: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)" },
  { name: "Autumn", value: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)" },
];

const BoardSection: React.FC<BoardSectionProps> = ({
  title,
  boards,
  loading,
  error,
  onRefresh,
  onCreateBoard,
  onOpenBoard,
  onDeleteBoard,
  showCreateButton = true,
  emptyMessage,
  emptyDescription,
  isOwnedSection = false,
}) => {
  const getOwnerName = (board: ExtendedBoard) => {
    if (typeof board.owner === 'object') {
      return board.owner.username;
    }
    return 'Unknown';
  };

  const getMembersCount = (board: ExtendedBoard) => {
    if (Array.isArray(board.members)) {
      return board.members.length;
    }
    return 0;
  };

  if (loading) {
    return (
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        </div>
        <div className="flex flex-col items-center justify-center py-16">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            <div className="absolute inset-0 animate-ping rounded-full h-12 w-12 border-4 border-blue-400 border-t-transparent opacity-20"></div>
          </div>
          <p className="text-gray-600 mt-4 font-medium">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        </div>
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8 border-t-4 border-red-500">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-red-600 text-2xl">⚠️</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Phiên đăng nhập đã hết hạn</h3>
              <p className="text-gray-600 mb-6">Vui lòng đăng nhập lại</p>
              <button
                onClick={onRefresh}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold transition-colors shadow-lg hover:shadow-xl"
              >
                Thử lại
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (boards.length === 0) {
    return (
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          {showCreateButton && onCreateBoard && (
            <button
              onClick={onCreateBoard}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl hover:scale-105"
            >
              <Plus size={20} strokeWidth={2.5} />
              Tạo bảng mới
            </button>
          )}
        </div>
        
        <div className="text-center py-16">
          <div className="max-w-md mx-auto">
            <div className="relative mb-8">
              <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto shadow-xl">
                {isOwnedSection ? (
                  <Crown size={40} className="text-gray-600" strokeWidth={1.5} />
                ) : (
                  <UserPlus size={40} className="text-gray-600" strokeWidth={1.5} />
                )}
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              {emptyMessage}
            </h3>
            <p className="text-gray-600 mb-8 text-lg leading-relaxed">
              {emptyDescription}
            </p>
            {showCreateButton && onCreateBoard && (
              <button
                onClick={onCreateBoard}
                className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-all shadow-xl hover:shadow-2xl hover:scale-105"
              >
                <Plus size={24} strokeWidth={2.5} />
                {isOwnedSection ? "Tạo bảng đầu tiên" : "Tạo bảng mới"}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        {showCreateButton && onCreateBoard && (
          <button
            onClick={onCreateBoard}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl hover:scale-105"
          >
            <Plus size={20} strokeWidth={2.5} />
            Tạo bảng mới
          </button>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {boards.map((board) => (
          <article
            key={board._id}
            onClick={() => onOpenBoard(board)}
            className="group relative h-40 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-2xl shadow-lg"
            style={{
              background: board.backgroundImage
                ? `url(${board.backgroundImage})`
                : board.backgroundColor || BACKGROUND_COLORS[0].value,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent group-hover:from-black/90 transition-all"></div>
            
            <div className="relative h-full p-5 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-white text-xl drop-shadow-lg line-clamp-2 leading-tight mb-2">
                  {board.title}
                </h3>
                {!isOwnedSection && (
                  <div className="flex items-center gap-1 text-xs text-white/90 font-medium">
                    <Crown size={12} strokeWidth={2} />
                    <span className="line-clamp-1">{getOwnerName(board)}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-white/95 font-semibold">
                  <span className="flex items-center gap-1.5 bg-white/25 backdrop-blur-md px-3 py-1.5 rounded-lg shadow-sm">
                    <Users size={14} strokeWidth={2.5} />
                    {getMembersCount(board)}
                  </span>
                  <span className="flex items-center gap-1.5 bg-white/25 backdrop-blur-md px-3 py-1.5 rounded-lg shadow-sm">
                    <Clock size={14} strokeWidth={2.5} />
                    {new Date(board.createdAt).toLocaleDateString("vi-VN", { day: "numeric", month: "numeric" })}
                  </span>
                </div>

                {isOwnedSection && onDeleteBoard && (
                  <button
                    onClick={(e) => onDeleteBoard(board._id, e)}
                    className="opacity-0 group-hover:opacity-100 transition-all bg-red-500/90 backdrop-blur-sm hover:bg-red-600 text-white p-2.5 rounded-lg shadow-lg transform hover:scale-110"
                    title="Xóa bảng"
                  >
                    <Trash2 size={16} strokeWidth={2.5} />
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
        
        {/* Create New Board Card */}
        {showCreateButton && onCreateBoard && (
          <button
            onClick={onCreateBoard}
            className="h-40 rounded-2xl border-3 border-dashed border-gray-300 hover:border-blue-500 bg-white/50 hover:bg-blue-50/80 backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-xl shadow-md group"
          >
            <div className="h-full flex flex-col items-center justify-center gap-3">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 group-hover:from-blue-200 group-hover:to-indigo-200 flex items-center justify-center transition-all group-hover:scale-110 shadow-md">
                <Plus size={28} className="text-blue-600 group-hover:text-blue-700" strokeWidth={2.5} />
              </div>
              <span className="text-gray-600 group-hover:text-blue-700 font-semibold text-base transition-colors">
                Tạo bảng mới
              </span>
            </div>
          </button>
        )}
      </div>
    </div>
  );
};

export default BoardSection;
