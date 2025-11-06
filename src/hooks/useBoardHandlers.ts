import { boardsApi } from "../api/boards";
import { listsApi } from "../api/lists";
import { cardsApi } from "../api/cards";
import { commentsApi } from "../api/comments";
import { setCardStatus, setBoardBackground, validateEmail } from "../utils/boardUtils";
import socketService from "../services/socketService";
import type { ExtendedCard, BoardMember } from "../types/board";
import type { List } from "../api/lists";

export const useBoardHandlers = (
  board: any,
  lists: List[],
  cards: ExtendedCard[],
  boardMembers: BoardMember[],
  setLists: (lists: List[]) => void,
  setCards: (cards: ExtendedCard[]) => void,
  setBoardMembers: (members: BoardMember[]) => void,
  setError: (error: string | null) => void,
  setShowNewList: (show: boolean) => void,
  setNewListTitle: (title: string) => void,
  setEditingList: (id: string | null) => void,
  setEditingListTitle: (title: string) => void,
  setShowNewCard: (id: string | null) => void,
  setNewCardTitle: (title: string) => void,
  setSelectedCard: (card: ExtendedCard | null) => void,
  setCardDescription: (desc: string) => void,
  setCardDeadline: (deadline: string) => void,
  setSelectedColor: (color: string) => void,
  setCardCompleted: (completed: boolean) => void,
  setSelectedAssignees: (assignees: string[]) => void,
  setComments: (comments: any[]) => void,
  setNewComment: (comment: string) => void,
  setEditingComment: (id: string | null) => void,
  setEditingCommentText: (text: string) => void,
  setShowBackgroundModal: (show: boolean) => void,
  setShowInviteModal: (show: boolean) => void,
  setInviteEmail: (email: string) => void,
  setInviteLoading: (loading: boolean) => void,
  setInviteSuccess: (success: boolean) => void,
  setRemovingMember: (id: string | null) => void,
  setDraggedCard: (card: ExtendedCard | null) => void,
  setDraggedFromList: (id: string | null) => void,
  setBoard: (board: any) => void,
  setBoardTitle: (title: string) => void,
  setEditingBoardTitle: (editing: boolean) => void,
  setBoardBackgroundState: (background: string) => void,
  username: string,
  userId: string
) => {
  // List Operations
  const handleAddList = async (newListTitle?: string) => {
    if (!board || !newListTitle?.trim()) return;
    try {
      const newList = await listsApi.createList(board._id, { title: newListTitle });
      setLists([...lists, newList]);
      setNewListTitle("");
      setShowNewList(false);
    } catch {
      setError("Lỗi khi tạo danh sách mới");
    }
  };

  const handleDeleteList = async (listId: string) => {
    if (!board || !window.confirm("Bạn có chắc muốn lưu trữ danh sách này? Danh sách và tất cả thẻ trong đó sẽ được lưu trữ và có thể khôi phục sau.")) return;
    try {
      await listsApi.deleteList(board._id, listId);
      setLists(lists.filter((l) => l._id !== listId));
      
      const deletedCards = cards.filter((c) => c.listId === listId);
      deletedCards.forEach(card => setCardStatus(card._id, false));
      setCards(cards.filter((c) => c.listId !== listId));
    } catch {
      setError("Lỗi khi lưu trữ danh sách");
    }
  };

  const handleUpdateListTitle = async (listId: string, editingListTitle: string) => {
    if (!board || !editingListTitle.trim()) {
      setEditingList(null);
      return;
    }
    try {
      const updated = await listsApi.updateList(board._id, listId, {
        title: editingListTitle,
      });
      setLists(lists.map((l) => (l._id === listId ? updated : l)));
      setEditingList(null);
      setEditingListTitle("");
    } catch {
      setError("Lỗi khi cập nhật tên danh sách");
    }
  };

  // Card Operations
  const handleAddCard = async (listId: string, newCardTitle: string) => {
    if (!newCardTitle.trim() || !board) return;
    try {
      const newCard = await cardsApi.createCard(board._id, listId, {
        title: newCardTitle,
        description: "",
        labels: [],
      });
      setCards([...cards, { ...newCard, isCompleted: false, createdBy: username }]);
      setNewCardTitle("");
      setShowNewCard(null);
    } catch {
      setError("Lỗi khi tạo thẻ");
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (!window.confirm("Bạn có chắc muốn lưu trữ thẻ này? Thẻ sẽ được lưu trữ và có thể khôi phục sau.")) return;
    try {
      await cardsApi.deleteCard(cardId);
      setCards(cards.filter((c) => c._id !== cardId));
      setCardStatus(cardId, false);
      if (board.selectedCard?._id === cardId) setSelectedCard(null);
    } catch {
      setError("Lỗi khi lưu trữ thẻ");
    }
  };

  const handleOpenCardDetail = async (card: ExtendedCard) => {
    setSelectedCard(card);
    setCardDescription(card.description || "");
    setCardDeadline(card.dueDate || "");
    setSelectedColor((card.labels && card.labels[0]) || "");
    setCardCompleted(card.isCompleted || false);
    setSelectedAssignees(card.assignees || []);
    
    // Enable editing list title when card is opened
    const cardList = lists.find(l => l._id === card.listId);
    if (cardList) {
      setEditingList(cardList._id);
      setEditingListTitle(cardList.title);
    }
    
    // Join Socket.IO room for this card
    socketService.joinCardRoom(card._id);
    
    // Load comments for this card
    try {
      const cardComments = await commentsApi.getCommentsByCard(card._id);
      setComments(cardComments);
    } catch (err) {
      setComments([]);
    }
  };

  const handleSaveCardDetails = async (
    selectedCard: ExtendedCard,
    cardDescription: string,
    cardDeadline: string,
    selectedColor: string,
    selectedAssignees: string[],
    cardCompleted: boolean
  ) => {
    if (!selectedCard) return;

    try {
      const updated = await cardsApi.updateCard(selectedCard._id, {
        description: cardDescription,
        dueDate: cardDeadline || undefined,
        labels: selectedColor ? [selectedColor] : [],
        assignees: selectedAssignees,
      });
      
      setCardStatus(selectedCard._id, cardCompleted);
      
      setCards(cards.map((c) => 
        c._id === selectedCard._id 
          ? { 
              ...updated, 
              isCompleted: cardCompleted, 
              createdBy: c.createdBy,
              checklistProgress: c.checklistProgress || { completed: 0, total: 0 }
            } 
          : c
      ));
      
      handleCloseCardModal();
    } catch (err) {
      // Error đã được toast hiển thị tự động qua axios interceptor
      console.error("Error updating card:", err);
      setError(null); // Clear error state
    }
  };

  const handleCloseCardModal = () => {
    // Leave Socket.IO room
    if (board.selectedCard) {
      socketService.leaveCardRoom(board.selectedCard._id);
    }
    
    setSelectedCard(null);
    setCardDescription("");
    setCardDeadline("");
    setSelectedColor("");
    setCardCompleted(false);
    setSelectedAssignees([]);
    setComments([]);
    setNewComment("");
    setEditingComment(null);
    setEditingCommentText("");
  };

  // Comment Operations
  const handleAddComment = async (selectedCard: ExtendedCard, newComment: string) => {
    if (!selectedCard || !newComment.trim()) return;
    
    try {
      await commentsApi.createComment(selectedCard._id, newComment);
      // Không tự thêm vào state, để Socket.IO event xử lý
      setNewComment("");
    } catch (err: any) {
      setError(`Lỗi khi thêm bình luận: ${err.response?.data?.message || err.message}`);
    }
  };

  const handleEditComment = async (commentId: string, editingCommentText: string) => {
    if (!editingCommentText.trim()) {
      setEditingComment(null);
      return;
    }
    
    try {
      await commentsApi.updateComment(commentId, editingCommentText);
      // Không tự cập nhật state, để Socket.IO event xử lý
      setEditingComment(null);
      setEditingCommentText("");
    } catch (err) {
      setError("Lỗi khi cập nhật bình luận");
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!window.confirm("Bạn có chắc muốn xóa bình luận này?")) return;
    
    try {
      await commentsApi.deleteComment(commentId);
      // Không tự xóa khỏi state, để Socket.IO event xử lý
    } catch (err) {
      setError("Lỗi khi xóa bình luận");
    }
  };

  const startEditingComment = (comment: any) => {
    setEditingComment(comment._id);
    setEditingCommentText(comment.text);
  };

  const cancelEditingComment = () => {
    setEditingComment(null);
    setEditingCommentText("");
  };

  // Drag & Drop Operations
  const handleDragStart = (e: React.DragEvent, card: ExtendedCard, listId: string) => {
    setDraggedCard(card);
    setDraggedFromList(listId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleDrop = async (e: React.DragEvent, targetListId: string, draggedCard: ExtendedCard, draggedFromList: string | null) => {
    e.preventDefault();
    if (!draggedCard || draggedFromList === targetListId) {
      setDraggedCard(null);
      setDraggedFromList(null);
      return;
    }
    
    try {
      const targetListCards = cards.filter((c) => c.listId === targetListId);
      const targetPosition = targetListCards.length;

      await cardsApi.moveCard(draggedCard._id, {
        targetListId,
        targetPosition,
      });

      setCards(
        cards.map((c) =>
          c._id === draggedCard._id
            ? { ...c, listId: targetListId, position: targetPosition }
            : c
        )
      );
    } catch {
      setError("Lỗi khi di chuyển thẻ");
    } finally {
      setDraggedCard(null);
      setDraggedFromList(null);
    }
  };

  // Board Operations
  const handleUpdateBoardTitle = async (boardTitle: string) => {
    if (!board || !boardTitle.trim()) {
      setEditingBoardTitle(false);
      setBoardTitle(board?.title || "");
      return;
    }
    try {
      const updated = await boardsApi.updateBoard(board._id, {
        title: boardTitle,
      });
      setBoard(updated);
      setEditingBoardTitle(false);
    } catch {
      setError("Lỗi khi cập nhật tên bảng");
      setBoardTitle(board.title);
      setEditingBoardTitle(false);
    }
  };

  const handleChangeBackground = (imageUrl: string, boardId: string) => {
    setBoardBackgroundState(imageUrl);
    setBoardBackground(boardId, imageUrl);
    setShowBackgroundModal(false);
  };

  // Member Operations
  const handleSendInvite = async (inviteEmail: string) => {
    if (!inviteEmail.trim() || !board) return;
    
    if (!validateEmail(inviteEmail)) {
      setError("Email không hợp lệ");
      setTimeout(() => setError(null), 3000);
      return;
    }

    // Kiểm tra xem email đã tồn tại trong members chưa
    const emailExists = boardMembers.some(member => member.email === inviteEmail);
    if (emailExists) {
      setError("Người dùng đã có trong nhóm");
      setTimeout(() => setError(null), 3000);
      return;
    }

    try {
      await boardsApi.inviteMemberByEmail(board._id, inviteEmail);
      
      setInviteSuccess(true);
      setTimeout(() => {
        setInviteEmail("");
        setShowInviteModal(false);
        setInviteSuccess(false);
      }, 2000);
    } catch (err: any) {
      
      let errorMessage = "Không thể gửi lời mời. Vui lòng thử lại.";
      
      if (err.response?.status === 404) {
        errorMessage = "Không tìm thấy người dùng với email này.";
      } else if (err.response?.status === 400) {
        errorMessage = err.response?.data?.message || "Người dùng đã có trong nhóm.";
      } else if (err.response?.status === 403) {
        errorMessage = "Bạn không có quyền mời thành viên vào bảng này.";
      }
      
      setError(errorMessage);
      setTimeout(() => setError(null), 5000);
    } finally {
      setInviteLoading(false);
    }
  };

  const handleCloseInviteModal = () => {
    setShowInviteModal(false);
    setInviteEmail("");
    setInviteSuccess(false);
    setError(null);
  };

  const removeMember = async (memberId: string) => {
    if (!board) {
      alert('Không tìm thấy thông tin board');
      return;
    }

    // Không cho phép xóa chính mình (người tạo board)
    if (memberId === userId) {
      alert('Bạn không thể xóa chính mình khỏi board');
      return;
    }

    // Tìm tên thành viên để hiển thị trong xác nhận
    const memberToRemove = boardMembers.find(m => m._id === memberId);
    const memberName = memberToRemove?.username || 'thành viên này';

    if (!confirm(`Bạn có chắc chắn muốn xóa ${memberName} khỏi board?`)) {
      return;
    }

    setRemovingMember(memberId);
    
    try {
      await boardsApi.removeMember(board._id, memberId);
      
      // Cập nhật danh sách thành viên với animation
      const updatedMembers = boardMembers.filter(member => member._id !== memberId);
      setBoardMembers(updatedMembers);
      
      // Hiển thị thông báo thành công
      setError(null);
      alert(`✅ Đã xóa ${memberName} khỏi board thành công`);
    } catch (err: any) {
      let errorMessage = 'Có lỗi xảy ra khi xóa thành viên';
      
      if (err.response?.status === 403) {
        errorMessage = 'Bạn không có quyền xóa thành viên khỏi board này';
      } else if (err.response?.status === 404) {
        errorMessage = 'Không tìm thấy thành viên hoặc board';
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      }
      
      alert(errorMessage);
    } finally {
      setRemovingMember(null);
    }
  };

  return {
    handleAddList,
    handleDeleteList,
    handleUpdateListTitle,
    handleAddCard,
    handleDeleteCard,
    handleOpenCardDetail,
    handleSaveCardDetails,
    handleCloseCardModal,
    handleAddComment,
    handleEditComment,
    handleDeleteComment,
    startEditingComment,
    cancelEditingComment,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleUpdateBoardTitle,
    handleChangeBackground,
    handleSendInvite,
    handleCloseInviteModal,
    removeMember
  };
};
