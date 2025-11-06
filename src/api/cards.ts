import api from './authApi';



export interface Card {
  _id: string;
  title: string;
  description: string;
  listId: string;
  position: number;
  createdBy: string;
  assignees: string[];
  members?: string[]; // Thành viên có quyền truy cập card
  admins?: string[]; // Admin của card
  labels: string[];
  dueDate: string | null;
  archived: boolean;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCardRequest {
  title: string;
  description?: string;
  labels?: string[];
  dueDate?: string;
}

export interface UpdateCardRequest {
  title?: string;
  description?: string;
  labels?: string[];
  assignees?: string[];
  dueDate?: string;
}

export interface MoveCardRequest {
  targetListId: string;
  targetPosition: number;
}

export const cardsApi = {
  // Lấy danh sách cards của list
  getCardsByList: async (listId: string): Promise<Card[]> => {
    const response = await api.get(`/lists/${listId}/cards`);
    return response.data;
  },

  // Tạo card mới
  createCard: async (boardId: string, listId: string, data: CreateCardRequest): Promise<Card> => {
    const response = await api.post(`/boards/${boardId}/lists/${listId}/cards`, data);
    return response.data;
  },

  // Cập nhật card
  updateCard: async (cardId: string, data: UpdateCardRequest): Promise<Card> => {
    const response = await api.put(`/cards/${cardId}`, data);
    return response.data;
  },

  // Archive card (thay vì xóa)
  deleteCard: async (cardId: string): Promise<void> => {
    await api.delete(`/cards/${cardId}`);
  },

  // Di chuyển card
  moveCard: async (cardId: string, data: MoveCardRequest): Promise<Card> => {
    const response = await api.post(`/cards/${cardId}/move`, data);
    return response.data;
  },

  // Restore card từ archive
  restoreCard: async (cardId: string): Promise<void> => {
    await api.post(`/cards/${cardId}/restore`);
  },

  // Lấy danh sách cards đã archive
  getArchivedCards: async (boardId: string): Promise<Card[]> => {
    const response = await api.get(`/boards/${boardId}/cards/archived`);
    return response.data;
  },

  // Thêm member vào card
  addCardMember: async (cardId: string, memberId: string): Promise<Card> => {
    const response = await api.post(`/cards/${cardId}/members`, { memberId });
    return response.data;
  },

  // Xóa member khỏi card
  removeCardMember: async (cardId: string, memberId: string): Promise<void> => {
    await api.delete(`/cards/${cardId}/members`, { data: { memberId } });
  },

  // Thêm admin vào card
  addCardAdmin: async (cardId: string, adminId: string): Promise<Card> => {
    const response = await api.post(`/cards/${cardId}/admins`, { adminId });
    return response.data;
  },

  // Kiểm tra quyền user với card
  checkCardPermission: async (cardId: string): Promise<{ hasAccess: boolean; isAdmin: boolean; isMember: boolean; isBoardOwner: boolean; card: Card }> => {
    const response = await api.get(`/cards/${cardId}/permission`);
    return response.data;
  },

  // Xóa admin khỏi card
  removeCardAdmin: async (cardId: string, adminId: string): Promise<void> => {
    await api.delete(`/cards/${cardId}/admins`, { data: { adminId } });
  }
};

