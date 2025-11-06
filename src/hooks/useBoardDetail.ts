import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { boardsApi, type Board } from "../api/boards";
import { listsApi, type List } from "../api/lists";
import { cardsApi } from "../api/cards";
import { fetchNormalizedCardsForBoard } from "../services/cardDataService";
import { useAuth } from "../contexts/AuthContext";
import socketService from "../services/socketService";
import type { ExtendedCard, BoardMember } from "../types/board";
import { BACKGROUND_IMAGES } from "../constants/boardConstants";
import { getCardStatus, getBoardBackground } from "../utils/boardUtils";

export const useBoardDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { username, userId, user } = useAuth();

  // Board State
  const [board, setBoard] = useState<Board | null>(null);
  const [lists, setLists] = useState<List[]>([]);
  const [cards, setCards] = useState<ExtendedCard[]>([]);
  const [boardMembers, setBoardMembers] = useState<BoardMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // UI State
  const [boardBackground, setBoardBackgroundState] = useState("");
  const [boardTitle, setBoardTitle] = useState("");
  const [editingBoardTitle, setEditingBoardTitle] = useState(false);
  
  // Archive State
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  
  // List State
  const [newListTitle, setNewListTitle] = useState("");
  const [showNewList, setShowNewList] = useState(false);
  const [editingList, setEditingList] = useState<string | null>(null);
  const [editingListTitle, setEditingListTitle] = useState("");
  
  // Card State
  const [newCardTitle, setNewCardTitle] = useState("");
  const [showNewCard, setShowNewCard] = useState<string | null>(null);
  const [selectedCard, setSelectedCard] = useState<ExtendedCard | null>(null);
  const [cardDescription, setCardDescription] = useState("");
  const [cardDeadline, setCardDeadline] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [cardCompleted, setCardCompleted] = useState(false);
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);

  // Checklist State
  const [cardChecklistProgress, setCardChecklistProgress] = useState<{[cardId: string]: {completed: number, total: number}}>({});

  // Comment State
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState("");

  // Modal State
  const [showBackgroundModal, setShowBackgroundModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteSuccess, setInviteSuccess] = useState(false);
  const [removingMember, setRemovingMember] = useState<string | null>(null);

  // Drag & Drop State
  const [draggedCard, setDraggedCard] = useState<ExtendedCard | null>(null);
  const [draggedFromList, setDraggedFromList] = useState<string | null>(null);

  const loadBoardData = async (boardId: string) => {
    try {
      setLoading(true);
      setError(null);

      const boardData = await boardsApi.getBoardById(boardId);
      
      // Xử lý board.owner - có thể là object hoặc string
      const processedBoardData = {
        ...boardData,
        owner: typeof boardData.owner === 'object' && boardData.owner 
          ? (boardData.owner as any)._id || (boardData.owner as any).id 
          : boardData.owner
      };
      
      setBoard(processedBoardData);
      setBoardTitle(boardData.title);
      // Đảm bảo boardMembers luôn là array và có cấu trúc đúng
      const members = Array.isArray(boardData.members) ? boardData.members : [];
      setBoardMembers(
        members.map((m: any) => {
          if (typeof m === "string") {
            return { _id: m, username: "Không rõ", email: "Không rõ" };
          }
          // Đảm bảo object có đủ các trường cần thiết
          return {
            _id: m._id || m.id || "",
            username: m.username || m.name || "Không rõ",
            email: m.email || "Không rõ",
            avatar: m.avatar || null
          };
        })
      );

      const listsData = await listsApi.getListsByBoard(boardId);
      setLists(listsData);

      const normalized = await fetchNormalizedCardsForBoard(
        processedBoardData,
        listsData,
        userId,
        cardChecklistProgress
      );
      setCards(normalized);
    } catch (err: any) {
      
      if (err.response?.status === 401) {
        setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
        setTimeout(() => {
          localStorage.removeItem('token');
          navigate('/login');
        }, 2000);
      } else {
        setError(`Lỗi tải dữ liệu: ${err.response?.data?.message || err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // Load Board Data
  useEffect(() => {
    if (!id) return;
    loadBoardData(id);
    setBoardBackgroundState(getBoardBackground(id) || BACKGROUND_IMAGES[0]);
  }, [id]);

  // Socket.IO setup
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      socketService.connect(token);
    } else {
    }

    return () => {
      socketService.disconnect();
    };
  }, []);

  // Socket.IO event listeners for comments (used by other components that need this state)
  // Note: CommentsList component manages its own state and listeners
  useEffect(() => {
    const handleCommentAdded = (data: any) => {
      if (selectedCard && data.comment && data.comment.cardId === selectedCard._id) {
        setComments(prev => {
          const exists = prev.some(c => c._id === data.comment._id);
          if (exists) return prev;
          return [...prev, data.comment];
        });
      }
    };

    const handleCommentUpdated = (data: any) => {
      if (selectedCard && data.comment && data.comment.cardId === selectedCard._id) {
        setComments(prev => prev.map(c => c._id === data.comment._id ? data.comment : c));
      }
    };

    const handleCommentDeleted = (data: any) => {
      if (selectedCard && data.commentId) {
        setComments(prev => prev.filter(c => c._id !== data.commentId));
      }
    };

    socketService.onCommentAdded(handleCommentAdded);
    socketService.onCommentUpdated(handleCommentUpdated);
    socketService.onCommentDeleted(handleCommentDeleted);

    return () => {
      // Only remove specific listeners, not all listeners (to avoid breaking CommentsList)
      socketService.offCommentAdded(handleCommentAdded);
      socketService.offCommentUpdated(handleCommentUpdated);
      socketService.offCommentDeleted(handleCommentDeleted);
    };
  }, [selectedCard]);

  // Sync checklist progress when cardChecklistProgress changes
  useEffect(() => {
    if (cards.length > 0 && Object.keys(cardChecklistProgress).length > 0) {
      const updatedCards = cards.map(card => {
        const progress = cardChecklistProgress[card._id];
        if (progress && (!card.checklistProgress || 
            card.checklistProgress.completed !== progress.completed || 
            card.checklistProgress.total !== progress.total)) {
          return { ...card, checklistProgress: progress };
        }
        return card;
      });
      
      // Only update if there are actual changes
      const hasChanges = updatedCards.some((card, index) => 
        card.checklistProgress !== cards[index].checklistProgress
      );
      
      if (hasChanges) {
        setCards(updatedCards);
      }
    }
  }, [cardChecklistProgress]);

  // Load current user data if userId is empty
  useEffect(() => {
    if (!userId && user) {
      // User object available
    }
  }, [userId, user]);

  return {
    // Board data
    board,
    lists,
    cards,
    boardMembers,
    loading,
    error,
    
    // UI state
    boardBackground,
    boardTitle,
    editingBoardTitle,
    
    // Archive state
    showArchiveModal,
    setShowArchiveModal,
    
    // List state
    newListTitle,
    showNewList,
    editingList,
    editingListTitle,
    
    // Card state
    newCardTitle,
    showNewCard,
    selectedCard,
    cardDescription,
    cardDeadline,
    selectedColor,
    cardCompleted,
    selectedAssignees,
    
    // Checklist state
    cardChecklistProgress,
    setCardChecklistProgress,
    
    // Comment state
    comments,
    newComment,
    editingComment,
    editingCommentText,
    
    // Modal state
    showBackgroundModal,
    showInviteModal,
    showMembersModal,
    inviteEmail,
    inviteLoading,
    inviteSuccess,
    removingMember,
    
    // Drag & Drop state
    draggedCard,
    draggedFromList,
    
    // Auth data
    username,
    userId,
    user,
    id,
    navigate,
    
    // Setters
    setBoard,
    setLists,
    setCards,
    setBoardMembers,
    setError,
    setBoardBackgroundState,
    setBoardTitle,
    setEditingBoardTitle,
    setNewListTitle,
    setShowNewList,
    setEditingList,
    setEditingListTitle,
    setNewCardTitle,
    setShowNewCard,
    setSelectedCard,
    setCardDescription,
    setCardDeadline,
    setSelectedColor,
    setCardCompleted,
    setSelectedAssignees,
    setComments,
    setNewComment,
    setEditingComment,
    setEditingCommentText,
    setShowBackgroundModal,
    setShowInviteModal,
    setShowMembersModal,
    setInviteEmail,
    setInviteLoading,
    setInviteSuccess,
    setRemovingMember,
    setDraggedCard,
    setDraggedFromList,
    
    // Functions
    loadBoardData
  };
};
