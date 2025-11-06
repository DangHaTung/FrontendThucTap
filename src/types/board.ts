// Shared types for Board components
export interface ExtendedCard {
  _id: string;
  title: string;
  description?: string;
  dueDate?: string | null;
  // Normalized fields for UI modes
  deadline?: string | null; // alias of dueDate
  color?: string; // first label as color
  labels?: string[];
  assignees?: string[];
  members?: string[]; // Thành viên có quyền truy cập card
  admins?: string[]; // Admin của card
  listId: string;
  isCompleted?: boolean;
  createdBy: string;
  position?: number;
  createdAt?: string;
  updatedAt?: string;
  checklistProgress?: {
    completed: number;
    total: number;
  };
}

export interface BoardMember {
  _id: string;
  username: string;
  email: string;
  avatar?: string | null;
}

export interface List {
  _id: string;
  title: string;
  boardId: string;
}
