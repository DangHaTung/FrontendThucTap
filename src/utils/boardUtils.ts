// Card Status Management
export const getCardStatus = (cardId: string): boolean => {
  return localStorage.getItem(`card-status-${cardId}`) === "completed";
};

export const setCardStatus = (cardId: string, completed: boolean): void => {
  if (completed) {
    localStorage.setItem(`card-status-${cardId}`, "completed");
  } else {
    localStorage.removeItem(`card-status-${cardId}`);
  }
};

// Board Background Management
export const getBoardBackground = (boardId: string): string => {
  return localStorage.getItem(`board-bg-${boardId}`) || "";
};

export const setBoardBackground = (boardId: string, imageUrl: string): void => {
  localStorage.setItem(`board-bg-${boardId}`, imageUrl);
};

// Validation
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Date Formatting
export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};
