import { useState, useEffect } from "react";
import { Plus, X, Trash2, Check, Calendar, AlertCircle, ArrowLeft, CheckCircle2, Image, UserPlus, Mail, Send, Users, MessageCircle, Archive, LayoutGrid, GitBranch, LayoutDashboard, Table } from "lucide-react";
import ListComponent from "../../components/List";
import ArchiveModal from "../../components/ArchiveModal";
import ChecklistComponent from "../../components/ChecklistComponent";
import ActivityComponent from "../../components/ActivityComponent";
import CommentsList from "../../components/CommentsList";
import CalendarView from "../../components/views/CalendarView";
import TimelineView from "../../components/views/TimelineView";
import DashboardView from "../../components/views/DashboardView";
import TableView from "../../components/views/TableView";
import { LABEL_COLORS, BACKGROUND_IMAGES } from "../../constants/boardConstants";
import { getCardStatus } from "../../utils/boardUtils";
import { useBoardDetail } from "../../hooks/useBoardDetail";
import { useBoardHandlers } from "../../hooks/useBoardHandlers";
import { listsApi } from "../../api/lists";
import { cardsApi } from "../../api/cards";
import { boardsApi } from "../../api/boards";
import "../../styles/BoardDetail.css";

// Types
interface BoardDetailProps {
  boardId: string;
  onBack: () => void;
}

type ViewMode = 'board' | 'calendar' | 'timeline' | 'dashboard' | 'table';

export default function BoardDetail({ }: BoardDetailProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const boardDetailState = useBoardDetail();
  const [isEditingCardTitle, setIsEditingCardTitle] = useState(false);
  const [editingCardTitle, setEditingCardTitle] = useState("");

  // Ensure datetime-local shows value inside the input
  const toInputDateTime = (value: string) => {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    // Convert to local ISO without seconds for datetime-local
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  useEffect(() => {
    if (boardDetailState.selectedCard) {
      setEditingCardTitle(boardDetailState.selectedCard.title);
      setIsEditingCardTitle(false);
    }
  }, [boardDetailState.selectedCard]);

  const handleSaveCardTitle = async () => {
    if (!boardDetailState.selectedCard) return;
    const newTitle = editingCardTitle.trim();
    if (!newTitle || newTitle === boardDetailState.selectedCard.title) {
      setIsEditingCardTitle(false);
      setEditingCardTitle(boardDetailState.selectedCard.title);
      return;
    }
    try {
      const updated = await cardsApi.updateCard(boardDetailState.selectedCard._id, { title: newTitle });
      boardDetailState.setCards(
        boardDetailState.cards.map(c => c._id === updated._id ? { ...c, title: updated.title } : c)
      );
      setIsEditingCardTitle(false);
    } catch (e) {
      // revert on error
      setEditingCardTitle(boardDetailState.selectedCard.title);
      setIsEditingCardTitle(false);
    }
  };
  
  const handlers = useBoardHandlers(
    boardDetailState.board,
    boardDetailState.lists,
    boardDetailState.cards,
    boardDetailState.boardMembers,
    boardDetailState.setLists,
    boardDetailState.setCards,
    boardDetailState.setBoardMembers,
    boardDetailState.setError,
    boardDetailState.setShowNewList,
    boardDetailState.setNewListTitle,
    boardDetailState.setEditingList,
    boardDetailState.setEditingListTitle,
    boardDetailState.setShowNewCard,
    boardDetailState.setNewCardTitle,
    boardDetailState.setSelectedCard,
    boardDetailState.setCardDescription,
    boardDetailState.setCardDeadline,
    boardDetailState.setSelectedColor,
    boardDetailState.setCardCompleted,
    boardDetailState.setSelectedAssignees,
    boardDetailState.setComments,
    boardDetailState.setNewComment,
    boardDetailState.setEditingComment,
    boardDetailState.setEditingCommentText,
    boardDetailState.setShowBackgroundModal,
    boardDetailState.setShowInviteModal,
    boardDetailState.setInviteEmail,
    boardDetailState.setInviteLoading,
    boardDetailState.setInviteSuccess,
    boardDetailState.setRemovingMember,
    boardDetailState.setDraggedCard,
    boardDetailState.setDraggedFromList,
    boardDetailState.setBoard,
    boardDetailState.setBoardTitle,
    boardDetailState.setEditingBoardTitle,
    boardDetailState.setBoardBackgroundState,
    boardDetailState.username,
    boardDetailState.userId
  );

  const toggleAssignee = (memberId: string) => {
    boardDetailState.setSelectedAssignees((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  // Loading State
  if (boardDetailState.loading) {
    return (
      <div className="board-container">
        <div className="board-background" style={{ backgroundImage: `url(${boardDetailState.boardBackground})` }} />
        <div className="board-overlay" />
        <div className="relative bg-white/95 backdrop-blur-sm rounded-xl p-8 shadow-2xl z-10">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto" />
          <p className="text-gray-700 mt-4 font-medium">Đang tải bảng...</p>
        </div>
      </div>
    );
  }

  // Error State
  if (boardDetailState.error && !boardDetailState.board) {
    return (
      <div className="board-container">
        <div className="board-background" style={{ backgroundImage: `url(${boardDetailState.boardBackground})` }} />
        <div className="board-overlay" />
        <div className="relative bg-white/95 backdrop-blur-sm rounded-xl p-8 shadow-2xl max-w-md w-full z-10 m-4">
          <div className="text-red-600 text-center">
            <AlertCircle size={48} className="mx-auto mb-4" />
            <p className="font-bold text-xl mb-2">Lỗi</p>
            <p className="text-sm text-gray-600 mb-6">{boardDetailState.error}</p>
            <button
              onClick={() => boardDetailState.loadBoardData(boardDetailState.id!)}
              className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              Thử lại
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="board-container">
      <div className="board-background" style={{ backgroundImage: `url(${boardDetailState.boardBackground})` }} />
      <div className="board-overlay" />
      
      <div className="board-content">
        {/* Top Bar */}
        <div className="relative px-8 pt-8 pb-4">
          <div className="flex items-center justify-between max-w-[1920px] mx-auto">
            <div className="flex items-center gap-4">
              <button
                onClick={() => boardDetailState.navigate("/dashboard")}
                className="text-white/90 hover:text-white hover:bg-white/20 p-2.5 rounded-xl transition-all backdrop-blur-sm shadow-lg"
                title="Quay lại"
              >
                <ArrowLeft size={22} />
              </button>
              <div className="bg-white/10 backdrop-blur-md px-5 py-2.5 rounded-xl shadow-lg border border-white/20">
                {boardDetailState.editingBoardTitle ? (
                  <input
                    value={boardDetailState.boardTitle}
                    onChange={(e) => boardDetailState.setBoardTitle(e.target.value)}
                    onBlur={() => handlers.handleUpdateBoardTitle(boardDetailState.boardTitle)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handlers.handleUpdateBoardTitle(boardDetailState.boardTitle);
                      if (e.key === "Escape") {
                        boardDetailState.setBoardTitle(boardDetailState.board?.title || "");
                        boardDetailState.setEditingBoardTitle(false);
                      }
                    }}
                    className="text-white text-lg font-bold bg-white/20 border-2 border-white/40 rounded-lg px-3 py-1 outline-none min-w-[200px] placeholder-white/60"
                    placeholder="Tên bảng..."
                    autoFocus
                  />
                ) : (
                  <h1
                    onClick={() => boardDetailState.setEditingBoardTitle(true)}
                    className="text-white text-lg font-bold drop-shadow-lg cursor-pointer hover:bg-white/10 px-3 py-1 rounded-lg transition-colors"
                    title="Nhấp để chỉnh sửa"
                  >
                    {boardDetailState.board?.title || "Bảng"}
                  </h1>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              {/* View Mode Buttons */}
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-xl p-1 shadow-lg border border-white/20">
                <button
                  onClick={() => setViewMode('board')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                    viewMode === 'board'
                      ? 'bg-white/20 text-white shadow-md'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                  title="Bảng"
                >
                  <LayoutGrid size={18} />
                  <span className="hidden sm:inline">Bảng</span>
                </button>
                <button
                  onClick={() => setViewMode('calendar')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                    viewMode === 'calendar'
                      ? 'bg-white/20 text-white shadow-md'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                  title="Lịch"
                >
                  <Calendar size={18} />
                  <span className="hidden sm:inline">Lịch</span>
                </button>
                <button
                  onClick={() => setViewMode('timeline')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                    viewMode === 'timeline'
                      ? 'bg-white/20 text-white shadow-md'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                  title="Dòng thời gian"
                >
                  <GitBranch size={18} />
                  <span className="hidden sm:inline">Dòng thời gian</span>
                </button>
                <button
                  onClick={() => setViewMode('dashboard')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                    viewMode === 'dashboard'
                      ? 'bg-white/20 text-white shadow-md'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                  title="Bảng điều khiển"
                >
                  <LayoutDashboard size={18} />
                  <span className="hidden sm:inline">Bảng điều khiển</span>
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                    viewMode === 'table'
                      ? 'bg-white/20 text-white shadow-md'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                  title="Bảng tính"
                >
                  <Table size={18} />
                  <span className="hidden sm:inline">Bảng tính</span>
                </button>
              </div>
              <button
                onClick={() => boardDetailState.setShowArchiveModal(true)}
                className="text-white/90 hover:text-white bg-white/10 hover:bg-white/20 backdrop-blur-md px-4 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 shadow-lg border border-white/20"
                title="Kho lưu trữ"
              >
                <Archive size={18} />
                Lưu trữ
              </button>
              <button
                onClick={() => boardDetailState.setShowMembersModal(true)}
                className="text-white/90 hover:text-white bg-white/10 hover:bg-white/20 backdrop-blur-md px-4 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 shadow-lg border border-white/20"
              >
                <Users size={18} />
                <span className="hidden sm:inline">{boardDetailState.boardMembers.length}</span>
              </button>
              <button
                onClick={() => boardDetailState.setShowInviteModal(true)}
                className="text-white/90 hover:text-white bg-white/10 hover:bg-white/20 backdrop-blur-md px-4 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 shadow-lg border border-white/20"
              >
                <UserPlus size={18} />
                <span className="hidden sm:inline">Mời</span>
              </button>
              <button
                onClick={() => boardDetailState.setShowBackgroundModal(true)}
                className="text-white/90 hover:text-white bg-white/10 hover:bg-white/20 backdrop-blur-md px-4 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 shadow-lg border border-white/20"
              >
                <Image size={18} />
                <span className="hidden sm:inline">Đổi nền</span>
              </button>
              <div className="text-sm text-white/90 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-xl font-medium shadow-lg border border-white/20">
                {boardDetailState.username}
              </div>
            </div>
          </div>
        </div>

        {/* View Content */}
        <div className="relative px-8 pb-8 overflow-x-auto">
          {viewMode === 'board' && (
            <div className="view-transition">
            <div className="flex space-x-5 min-w-max max-w-[1920px] mx-auto">
              {boardDetailState.lists.map((list) => (
                <ListComponent
                  key={list._id}
                  list={list}
                  cards={boardDetailState.cards}
                  boardMembers={boardDetailState.boardMembers}
                  editingList={boardDetailState.editingList}
                  editingListTitle={boardDetailState.editingListTitle}
                  showNewCard={boardDetailState.showNewCard}
                  newCardTitle={boardDetailState.newCardTitle}
                  onUpdateListTitle={(listId) => handlers.handleUpdateListTitle(listId, boardDetailState.editingListTitle)}
                  onDeleteList={handlers.handleDeleteList}
                  onSetEditingList={boardDetailState.setEditingList}
                  onSetEditingListTitle={boardDetailState.setEditingListTitle}
                  onSetEditingListNull={() => boardDetailState.setEditingList(null)}
                  onOpenCardDetail={handlers.handleOpenCardDetail}
                  onDeleteCard={handlers.handleDeleteCard}
                  onDragStart={handlers.handleDragStart}
                  onDragOver={handlers.handleDragOver}
                  onDrop={(e, targetListId) => handlers.handleDrop(e, targetListId, boardDetailState.draggedCard!, boardDetailState.draggedFromList)}
                  onSetShowNewCard={boardDetailState.setShowNewCard}
                  onSetNewCardTitle={boardDetailState.setNewCardTitle}
                  onAddCard={(listId) => handlers.handleAddCard(listId, boardDetailState.newCardTitle)}
                />
              ))}

              {boardDetailState.showNewList ? (
                <div className="w-80 flex-shrink-0 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl p-5 border border-white/30">
                  <input
                    type="text"
                    value={boardDetailState.newListTitle}
                    onChange={(e) => boardDetailState.setNewListTitle(e.target.value)}
                    placeholder="Nhập tên danh sách..."
                    className="w-full px-4 py-3 text-base border-2 border-gray-300 rounded-xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 font-semibold"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handlers.handleAddList(boardDetailState.newListTitle);
                      if (e.key === "Escape") {
                        boardDetailState.setShowNewList(false);
                        boardDetailState.setNewListTitle("");
                      }
                    }}
                  />
                  <div className="flex items-center space-x-2 mt-4">
                    <button
                      onClick={() => handlers.handleAddList(boardDetailState.newListTitle)}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-xl transition-colors font-semibold shadow-lg"
                    >
                      Thêm danh sách
                    </button>
                    <button
                      onClick={() => {
                        boardDetailState.setShowNewList(false);
                        boardDetailState.setNewListTitle("");
                      }}
                      className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-xl transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => boardDetailState.setShowNewList(true)}
                  className="w-80 flex-shrink-0 bg-white/10 hover:bg-white/20 backdrop-blur-xl rounded-2xl p-6 flex items-center justify-center space-x-3 text-white transition-all shadow-xl border border-white/20 hover:border-white/40"
                >
                  <Plus size={24} />
                  <span className="font-semibold text-lg">Thêm danh sách</span>
                </button>
              )}
            </div>
            </div>
          )}

          {viewMode === 'calendar' && (
            <div className="view-transition">
              <CalendarView
              cards={boardDetailState.cards}
              lists={boardDetailState.lists}
              boardMembers={boardDetailState.boardMembers}
              onCardClick={handlers.handleOpenCardDetail}
            />
            </div>
          )}

          {viewMode === 'timeline' && (
            <div className="view-transition">
              <TimelineView
              cards={boardDetailState.cards}
              lists={boardDetailState.lists}
              boardMembers={boardDetailState.boardMembers}
              onCardClick={handlers.handleOpenCardDetail}
            />
            </div>
          )}

          {viewMode === 'dashboard' && (
            <div className="view-transition">
              <DashboardView
              cards={boardDetailState.cards}
              lists={boardDetailState.lists}
              board={boardDetailState.board}
              boardMembers={boardDetailState.boardMembers}
            />
            </div>
          )}

          {viewMode === 'table' && (
            <div className="view-transition">
              <TableView
                cards={boardDetailState.cards}
                lists={boardDetailState.lists}
                boardMembers={boardDetailState.boardMembers}
                onCardClick={handlers.handleOpenCardDetail}
                setCards={boardDetailState.setCards}
              />
            </div>
          )}
        </div>
      </div>

      {/* Members Modal */}
      {boardDetailState.showMembersModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-slideUp">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Users className="text-blue-600" size={20} />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Thành viên bảng</h2>
                </div>
                <button
                  onClick={() => boardDetailState.setShowMembersModal(false)}
                  className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {boardDetailState.board && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-xl">
                  <p className="text-sm text-blue-900 font-medium">
                    Chủ sở hữu có thể quản lý admin và thành viên. Admin có thể tạo card và quản lý thành viên.
                  </p>
                </div>
              )}

              <div className="space-y-2 max-h-96 overflow-y-auto custom-scrollbar">
                {boardDetailState.boardMembers.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">Chưa có thành viên nào</p>
                ) : (
                  boardDetailState.boardMembers.map((member) => {
                    const isOwner = boardDetailState.board && member._id === boardDetailState.board.owner;
                    const isAdmin = boardDetailState.board?.admins?.some(a => {
                      const adminId = typeof a === 'string' ? a : a._id;
                      return adminId === member._id;
                    });
                    const isCurrentUser = member._id === boardDetailState.userId;
                    const currentUserIsOwner = boardDetailState.board && boardDetailState.userId === boardDetailState.board.owner;
                    
                    return (
                      <div
                        key={member._id}
                        className={`flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition-all duration-300 ${
                          boardDetailState.removingMember === member._id ? 'opacity-50 scale-95' : ''
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                          isOwner ? 'bg-gradient-to-br from-purple-500 to-pink-600' : 
                          isAdmin ? 'bg-gradient-to-br from-blue-500 to-indigo-600' : 
                          'bg-gradient-to-br from-gray-500 to-gray-600'
                        }`}>
                          {(member.username || "U").charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-gray-900">{member.username || "Không rõ"}</p>
                            {isOwner && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                                Chủ sở hữu
                              </span>
                            )}
                            {isAdmin && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                                Admin
                              </span>
                            )}
                            {!isOwner && !isAdmin && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                                Thành viên
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500">{member.email || "Không rõ"}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {isCurrentUser && <span className="text-xs text-gray-500">- Bạn</span>}
                          {!isCurrentUser && currentUserIsOwner && !isOwner && (
                            <>
                              {!isAdmin ? (
                                <button
                                  onClick={async () => {
                                    try {
                                      await boardsApi.promoteToAdmin(boardDetailState.board!._id, member._id);
                                      // Reload board to refresh admins
                                      const updatedBoard = await boardsApi.getBoardById(boardDetailState.board!._id);
                                      boardDetailState.setBoard(updatedBoard);
                                    } catch (err: any) {
                                      boardDetailState.setError(err.response?.data?.message || "Lỗi khi promote admin");
                                    }
                                  }}
                                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm transition-all flex items-center gap-1.5"
                                  title="Thăng cấp lên Admin"
                                >
                                  <UserPlus size={14} />
                                  <span className="hidden sm:inline">Admin</span>
                                </button>
                              ) : (
                                <button
                                  onClick={async () => {
                                    try {
                                      await boardsApi.removeAdmin(boardDetailState.board!._id, member._id);
                                      // Reload board to refresh admins
                                      const updatedBoard = await boardsApi.getBoardById(boardDetailState.board!._id);
                                      boardDetailState.setBoard(updatedBoard);
                                    } catch (err: any) {
                                      boardDetailState.setError(err.response?.data?.message || "Lỗi khi xóa admin");
                                    }
                                  }}
                                  className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white rounded text-sm transition-all flex items-center gap-1.5"
                                  title="Hạ quyền khỏi Admin"
                                >
                                  <UserPlus size={14} />
                                  <span className="hidden sm:inline">Thành viên</span>
                                </button>
                              )}
                              <button
                                onClick={() => handlers.removeMember(member._id)}
                                disabled={boardDetailState.removingMember === member._id}
                                className={`px-3 py-1 text-white rounded text-sm transition-all flex items-center gap-1.5 ${
                                  boardDetailState.removingMember === member._id
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-orange-500 hover:bg-orange-600 hover:shadow-md'
                                }`}
                                title="Xóa thành viên"
                              >
                                {boardDetailState.removingMember === member._id ? (
                                  <>
                                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    <span>...</span>
                                  </>
                                ) : (
                                  <>
                                    <Trash2 size={14} />
                                    <span className="hidden sm:inline">Xóa</span>
                                  </>
                                )}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invite Modal */}
      {boardDetailState.showInviteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-slideUp">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Mail className="text-blue-600" size={20} />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">Mời thành viên</h2>
                </div>
                <button
                  onClick={handlers.handleCloseInviteModal}
                  className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {boardDetailState.inviteSuccess ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                    <CheckCircle2 className="text-green-600" size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Đã thêm thành công!</h3>
                  <p className="text-gray-600">
                    <span className="font-semibold">{boardDetailState.inviteEmail}</span>
                    <br />đã được thêm vào bảng
                  </p>
                </div>
              ) : (
                <>
                  <div className="mb-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Email người dùng
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        value={boardDetailState.inviteEmail}
                        onChange={(e) => boardDetailState.setInviteEmail(e.target.value)}
                        placeholder="example@email.com"
                        disabled={boardDetailState.inviteLoading}
                        className="w-full px-4 py-3 pl-11 border-2 border-gray-300 rounded-xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !boardDetailState.inviteLoading) handlers.handleSendInvite(boardDetailState.inviteEmail);
                          if (e.key === "Escape") handlers.handleCloseInviteModal();
                        }}
                        autoFocus
                      />
                      <Mail className="absolute left-3.5 top-3.5 text-gray-400" size={18} />
                    </div>
                    {boardDetailState.error && (
                      <p className="text-red-600 text-xs mt-2 flex items-center gap-1">
                        <AlertCircle size={12} />
                        {boardDetailState.error}
                      </p>
                    )}
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                    <div className="flex gap-3">
                      <AlertCircle className="text-blue-600 flex-shrink-0" size={20} />
                      <div>
                        <p className="text-sm text-blue-900 font-medium mb-1">
                          Thêm thành viên vào bảng
                        </p>
                        <p className="text-xs text-blue-700">
                          Người dùng với email này sẽ được thêm ngay vào bảng nếu đã đăng ký tài khoản.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={handlers.handleCloseInviteModal}
                      disabled={boardDetailState.inviteLoading}
                      className="flex-1 px-5 py-3 text-gray-700 hover:bg-gray-100 rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Hủy
                    </button>
                    <button
                      onClick={() => handlers.handleSendInvite(boardDetailState.inviteEmail)}
                      disabled={boardDetailState.inviteLoading || !boardDetailState.inviteEmail.trim()}
                      className="flex-1 px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                    >
                      {boardDetailState.inviteLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Đang thêm...
                        </>
                      ) : (
                        <>
                          <Send size={18} />
                          Thêm thành viên
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Background Modal */}
      {boardDetailState.showBackgroundModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto animate-slideUp">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Chọn hình nền</h2>
                <button
                  onClick={() => boardDetailState.setShowBackgroundModal(false)}
                  className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-lg transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {BACKGROUND_IMAGES.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => handlers.handleChangeBackground(img, boardDetailState.id!)}
                    className={`relative h-32 rounded-xl overflow-hidden transition-all shadow-md hover:shadow-xl ${
                      boardDetailState.boardBackground === img
                        ? "ring-4 ring-blue-500 ring-offset-2 scale-105"
                        : "hover:scale-105"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Hình nền ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {boardDetailState.boardBackground === img && (
                      <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                        <div className="bg-blue-500 text-white p-2 rounded-full">
                          <Check size={20} />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Card Detail Modal */}
      {boardDetailState.selectedCard && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden animate-slideUp flex flex-col card-detail-modal">
            <div className="flex flex-1 min-h-0">
              {/* Left Side - Card Details */}
              <div className="flex-1 p-6 overflow-y-auto custom-scrollbar card-detail-content">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    {isEditingCardTitle ? (
                      <input
                        value={editingCardTitle}
                        onChange={(e) => setEditingCardTitle(e.target.value)}
                        onBlur={handleSaveCardTitle}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveCardTitle();
                          if (e.key === 'Escape') {
                            setIsEditingCardTitle(false);
                            setEditingCardTitle(boardDetailState.selectedCard!.title);
                          }
                        }}
                        className="w-full text-2xl font-bold text-gray-900 mb-1 border-2 border-gray-300 rounded-lg px-3 py-1 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        autoFocus
                      />
                    ) : (
                      <h2
                        className="text-2xl font-bold text-gray-900 mb-1 cursor-text hover:bg-gray-100 rounded px-2"
                        onClick={() => setIsEditingCardTitle(true)}
                        title="Nhấp để chỉnh sửa tiêu đề"
                      >
                        {boardDetailState.selectedCard.title}
                      </h2>
                    )}
                    <p className="text-sm text-gray-500">
                      trong danh sách <span className="font-medium">{boardDetailState.lists.find(l => l._id === boardDetailState.selectedCard?.listId)?.title}</span>
                    </p>
                    {boardDetailState.selectedCard.createdBy && (
                      <p className="text-xs text-gray-500 mt-1">
                        Tạo bởi: <span className="font-medium">{boardDetailState.selectedCard.createdBy}</span>
                      </p>
                    )}
                  </div>
                  <button
                    onClick={handlers.handleCloseCardModal}
                    className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-lg transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="mb-6">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={boardDetailState.cardCompleted}
                        onChange={(e) => boardDetailState.setCardCompleted(e.target.checked)}
                        className="sr-only"
                      />
                      <div className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all ${
                        boardDetailState.cardCompleted
                          ? 'bg-green-500 border-green-500'
                          : 'border-gray-300 group-hover:border-green-500'
                      }`}>
                        {boardDetailState.cardCompleted && <Check size={16} className="text-white" />}
                      </div>
                    </div>
                    <span className={`text-base font-medium transition-colors ${
                      boardDetailState.cardCompleted ? 'text-green-600' : 'text-gray-700'
                    }`}>
                      {boardDetailState.cardCompleted ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}
                    </span>
                  </label>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Màu nhãn
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    {LABEL_COLORS.map((color) => (
                      <button
                        key={color.value}
                        onClick={() => boardDetailState.setSelectedColor(color.value)}
                        className={`w-20 h-10 rounded-lg relative transition-all ${color.bg} ${
                          boardDetailState.selectedColor === color.value ? "ring-2 ring-offset-2 ring-blue-500 scale-110" : "hover:scale-105"
                        }`}
                        title={color.name}
                      >
                        {boardDetailState.selectedColor === color.value && (
                          <Check className="absolute inset-0 m-auto text-white drop-shadow-lg" size={18} />
                        )}
                      </button>
                    ))}
                    <button
                      onClick={() => boardDetailState.setSelectedColor("")}
                      className="w-20 h-10 rounded-lg border-2 border-gray-300 hover:bg-gray-100 transition-colors text-xs font-medium text-gray-600"
                    >
                      Không
                    </button>
                  </div>
                </div>

                {/* Assignees Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Người phụ trách
                  </label>
                  {boardDetailState.boardMembers.length === 0 ? (
                    <p className="text-xs text-gray-500">Chưa có thành viên nào trong bảng.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {boardDetailState.boardMembers.map((member) => {
                        const isSelected = boardDetailState.selectedAssignees.includes(member._id);
                        const initials = (member.username || member.email || 'U').charAt(0).toUpperCase();
                        return (
                          <button
                            key={member._id}
                            type="button"
                            onClick={() => toggleAssignee(member._id)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition shadow-sm ${
                              isSelected ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                            }`}
                            title={member.username}
                          >
                            <span className="w-6 h-6 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center text-[10px] font-bold">
                              {member.avatar ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={member.avatar} alt={member.username || ''} className="w-full h-full object-cover" />
                              ) : (
                                <span>{initials}</span>
                              )}
                            </span>
                            <span className="text-xs font-medium">{member.username || member.email}</span>
                            {isSelected && <Check size={14} className="opacity-90" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    <Calendar className="inline mr-2" size={16} />
                    Hạn chót
                  </label>
                  <input
                    type="datetime-local"
                    value={toInputDateTime(boardDetailState.cardDeadline)}
                    onChange={(e) => boardDetailState.setCardDeadline(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                  />
                  {boardDetailState.cardDeadline && new Date(boardDetailState.cardDeadline) < new Date() && !boardDetailState.cardCompleted && (
                    <p className="text-red-600 text-xs mt-2 flex items-center gap-1 bg-red-50 px-3 py-2 rounded-lg font-medium">
                      <AlertCircle size={14} />
                      Đã quá hạn - nhiệm vụ này đã trễ hạn
                    </p>
                  )}
                  {/* Removed separate display text to keep value inside the input */}
                </div>

                {/* Checklist Section */}
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    <Check className="inline mr-2" size={16} />
                    Checklist
                  </label>
                  <ChecklistComponent
                    cardId={boardDetailState.selectedCard!._id}
                    onProgressChange={(completed, total) => {
                      boardDetailState.setCardChecklistProgress(prev => ({
                        ...prev,
                        [boardDetailState.selectedCard!._id]: { completed, total }
                      }));
                    }}
                  />
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Mô tả
                  </label>
                  <textarea
                    value={boardDetailState.cardDescription}
                    onChange={(e) => boardDetailState.setCardDescription(e.target.value)}
                    placeholder="Thêm mô tả chi tiết hơn..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-none transition-all"
                    rows={6}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {boardDetailState.cardDescription.length} ký tự
                  </p>
                </div>

                {/* Activity - moved to left side close to main details */}
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Hoạt động</h4>
                  <ActivityComponent cardId={boardDetailState.selectedCard!._id} />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <button
                    onClick={handlers.handleCloseCardModal}
                    className="px-5 py-2.5 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition-colors"
                  >
                    Hủy
                  </button>
                  <button
                    onClick={() => handlers.handleSaveCardDetails(
                      boardDetailState.selectedCard!,
                      boardDetailState.cardDescription,
                      boardDetailState.cardDeadline,
                      boardDetailState.selectedColor,
                      boardDetailState.selectedAssignees,
                      boardDetailState.cardCompleted
                    )}
                    className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg font-medium transition-all shadow-md hover:shadow-lg"
                  >
                    Lưu thay đổi
                  </button>
                </div>
              </div>

              {/* Right Side - Comments */}
              <div className="w-96 border-l border-gray-200 bg-gray-50 flex flex-col">
                <div className="flex items-center gap-3 mb-6 p-6 pb-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <MessageCircle className="text-blue-600" size={18} />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">Nhận xét</h3>
                </div>

                {/* Comments List - Scrollable */}
                <div className="flex-1 overflow-hidden card-detail-comments">
                  {/* Add Comment */}
                  <div className="mb-6">
                  <textarea
                    value={boardDetailState.newComment}
                    onChange={(e) => boardDetailState.setNewComment(e.target.value)}
                    placeholder="Viết bình luận..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-none transition-all"
                    rows={3}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handlers.handleAddComment(boardDetailState.selectedCard!, boardDetailState.newComment);
                      }
                    }}
                  />
                  <div className="flex justify-end mt-2">
                    <button
                      onClick={() => handlers.handleAddComment(boardDetailState.selectedCard!, boardDetailState.newComment)}
                      disabled={!boardDetailState.newComment.trim()}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm rounded-lg font-medium transition-colors flex items-center gap-2"
                    >
                      <Send size={14} />
                      Bình luận
                    </button>
                  </div>
                </div>

                {/* Comments List */}
                <CommentsList cardId={boardDetailState.selectedCard!._id} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Archive Modal */}
      <ArchiveModal
        isOpen={boardDetailState.showArchiveModal}
        onClose={() => boardDetailState.setShowArchiveModal(false)}
        boardId={boardDetailState.board?._id || ""}
        onRestoreList={() => {
          // Reload lists when a list is restored
          if (boardDetailState.board?._id) {
            listsApi.getListsByBoard(boardDetailState.board._id).then(lists => {
              boardDetailState.setLists(lists);
              // Reload cards with checklist progress
              Promise.all(
                lists.map(list => 
                  cardsApi.getCardsByList(list._id)
                )
              ).then(cardArrays => {
                const allCards = cardArrays.flat();
                boardDetailState.setCards(allCards.map(card => ({ 
                  ...card, 
                  isCompleted: getCardStatus(card._id),
                  checklistProgress: boardDetailState.cardChecklistProgress[card._id] || { completed: 0, total: 0 }
                })));
              });
            });
          }
        }}
        onRestoreCard={() => {
          // Reload cards when a card is restored
          if (boardDetailState.board?._id) {
            Promise.all(
              boardDetailState.lists.map(list => 
                cardsApi.getCardsByList(list._id)
              )
            ).then(cardArrays => {
              const allCards = cardArrays.flat();
              boardDetailState.setCards(allCards.map(card => ({ 
                ...card, 
                isCompleted: getCardStatus(card._id),
                checklistProgress: boardDetailState.cardChecklistProgress[card._id] || { completed: 0, total: 0 }
              })));
            });
          }
        }}
      />
    </div>
  );
}