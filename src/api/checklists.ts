import api from './authApi';

export interface ChecklistItem {
  _id: string;
  text: string;
  completed: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface Checklist {
  _id: string;
  title: string;
  cardId: string;
  items: ChecklistItem[];
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateChecklistRequest {
  title: string;
}

export interface CreateChecklistItemRequest {
  text: string;
}

export interface UpdateChecklistRequest {
  title: string;
}

export interface UpdateChecklistItemRequest {
  text?: string;
  completed?: boolean;
}

export const checklistsApi = {
  // Lấy tất cả checklist của một card
  getChecklistsByCard: async (cardId: string): Promise<Checklist[]> => {
    const response = await api.get(`/cards/${cardId}/checklists`);
    return response.data;
  },

  // Tạo checklist mới
  createChecklist: async (cardId: string, data: CreateChecklistRequest): Promise<Checklist> => {
    const response = await api.post(`/cards/${cardId}/checklists`, data);
    return response.data;
  },

  // Cập nhật checklist
  updateChecklist: async (checklistId: string, data: UpdateChecklistRequest): Promise<Checklist> => {
    const response = await api.put(`/checklists/${checklistId}`, data);
    return response.data;
  },

  // Xóa checklist
  deleteChecklist: async (checklistId: string): Promise<void> => {
    await api.delete(`/checklists/${checklistId}`);
  },

  // Tạo checklist item mới
  createChecklistItem: async (checklistId: string, data: CreateChecklistItemRequest): Promise<ChecklistItem> => {
    const response = await api.post(`/checklists/${checklistId}/items`, data);
    return response.data;
  },

  // Cập nhật checklist item
  updateChecklistItem: async (itemId: string, data: UpdateChecklistItemRequest): Promise<ChecklistItem> => {
    const response = await api.put(`/checklist-items/${itemId}`, data);
    return response.data;
  },

  // Xóa checklist item
  deleteChecklistItem: async (itemId: string): Promise<void> => {
    await api.delete(`/checklist-items/${itemId}`);
  }
};

