import api from './authApi';

export interface List {
  _id: string;
  title: string;
  boardId: string;
  position: number;
  archived: boolean;
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateListRequest {
  title: string;
}

export const listsApi = {
  // Lấy danh sách lists của board
  getListsByBoard: async (boardId: string): Promise<List[]> => {
    const response = await api.get(`/boards/${boardId}/lists`);
    return response.data;
  },

  // Tạo list mới
  createList: async (boardId: string, data: CreateListRequest): Promise<List> => {
    const response = await api.post(`/boards/${boardId}/lists`, data);
    return response.data;
  },

  // Cập nhật list
  updateList: async (boardId: string, listId: string, data: { title: string }): Promise<List> => {
    const response = await api.put(`/boards/${boardId}/lists/${listId}`, data);
    return response.data;
  },

  // Archive list (thay vì xóa)
  deleteList: async (boardId: string, listId: string): Promise<void> => {
    await api.delete(`/boards/${boardId}/lists/${listId}`);
  },

  // Restore list từ archive
  restoreList: async (boardId: string, listId: string): Promise<void> => {
    await api.post(`/boards/${boardId}/lists/${listId}/restore`);
  },

  // Lấy danh sách lists đã archive
  getArchivedLists: async (boardId: string): Promise<List[]> => {
    const response = await api.get(`/boards/${boardId}/lists/archived`);
    return response.data;
  }
};

