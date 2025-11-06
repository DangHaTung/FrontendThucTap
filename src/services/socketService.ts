import { io } from 'socket.io-client';

class SocketService {
  private socket: any = null;
  private token: string | null = null;

  connect(token: string) {
    this.token = token;
    this.socket = io('http://localhost:3000', {
      auth: {
        token: token
      },
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true
    });

    this.socket.on('connect', () => {
      // Connected to server
    });

    this.socket.on('disconnect', (_reason: string) => {
      // Disconnected from server
    });

    this.socket.on('connect_error', (error: any) => {
    });

    this.socket.on('reconnect', (_attemptNumber: number) => {
      // Reconnected to server
    });

    this.socket.on('reconnect_error', (error: any) => {
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinCardRoom(cardId: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('join-card', cardId);
    } else {
    }
  }

  leaveCardRoom(cardId: string) {
    if (this.socket && this.socket.connected) {
      this.socket.emit('leave-card', cardId);
    } else {
    }
  }

  onCommentAdded(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('comment-added', callback);
    }
  }

  offCommentAdded(callback?: (data: any) => void) {
    if (this.socket) {
      if (callback) {
        this.socket.off('comment-added', callback);
      } else {
        this.socket.off('comment-added');
      }
    }
  }

  onCommentUpdated(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('comment-updated', callback);
    }
  }

  offCommentUpdated(callback?: (data: any) => void) {
    if (this.socket) {
      if (callback) {
        this.socket.off('comment-updated', callback);
      } else {
        this.socket.off('comment-updated');
      }
    }
  }

  onCommentDeleted(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('comment-deleted', callback);
    }
  }

  offCommentDeleted(callback?: (data: any) => void) {
    if (this.socket) {
      if (callback) {
        this.socket.off('comment-deleted', callback);
      } else {
        this.socket.off('comment-deleted');
      }
    }
  }

  onActivityAdded(callback: (activity: any) => void) {
    if (this.socket) {
      this.socket.on('activity_added', (data: any) => {
        callback(data);
      });
    }
  }

  offActivityAdded(callback: (activity: any) => void) {
    if (this.socket) {
      this.socket.off('activity_added', (data: any) => {
        callback(data);
      });
    }
  }

  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }

  isConnected() {
    return this.socket && this.socket.connected;
  }
}

export default new SocketService();
