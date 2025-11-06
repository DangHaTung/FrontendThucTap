import api from './authApi';

export interface Activity {
  _id: string;
  type: string;
  cardId: string;
  boardId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  data: any;
  createdAt: string;
  updatedAt: string;
}

export const activitiesApi = {
  // Lấy danh sách activities của một card
  getActivitiesByCard: async (cardId: string): Promise<Activity[]> => {
    const response = await api.get(`/cards/${cardId}/activities`);
    return response.data;
  },

  // Phân trang hoạt động theo card (nếu backend hỗ trợ)
  getActivitiesByCardPaginated: async (
    cardId: string,
    { limit = 10, skip = 0 }: { limit?: number; skip?: number } = {}
  ): Promise<Activity[]> => {
    const response = await api.get(`/cards/${cardId}/activities`, {
      params: { limit, skip }
    });
    return response.data;
  },

  // Lấy danh sách activities của một board
  getActivitiesByBoard: async (boardId: string): Promise<Activity[]> => {
    const response = await api.get(`/boards/${boardId}/activities`);
    return response.data;
  }
};






