import { useEffect, useRef, useState } from "react";
import { commentsApi, type Comment } from "../api/comments";
import socketService from "../services/socketService";

interface CommentsListProps {
  cardId: string;
  pageSize?: number;
}

export default function CommentsList({ cardId, pageSize = 10 }: CommentsListProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(true);
  const [hasPrev, setHasPrev] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const topRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setPage(0);
    setHasPrev(false);
    setHasNext(true);
    loadPage(0);
    
    // Join card room for real-time updates
    socketService.joinCardRoom(cardId);
    
    return () => {
      // Leave card room when component unmounts or cardId changes
      socketService.leaveCardRoom(cardId);
    };
  }, [cardId]);

  const loadPage = async (p: number) => {
    if (loading) return;
    try {
      setLoading(true);
      let data: Comment[] = [];
      try {
        data = await commentsApi.getCommentsByCardPaginated(cardId, { limit: pageSize, skip: p * pageSize });
      } catch {
        const all = await commentsApi.getCommentsByCard(cardId);
        data = all.slice(p * pageSize, p * pageSize + pageSize);
      }
      setComments(data);
      setPage(p);
      setHasPrev(p > 0);
      setHasNext(data.length === pageSize);
    } finally {
      setLoading(false);
    }
  };

  // Real-time socket event listeners
  useEffect(() => {
    const handleCommentAdded = (data: any) => {
      if (data.comment && data.comment.cardId === cardId) {
        // Check if comment already exists (avoid duplicates)
        setComments(prev => {
          const exists = prev.some(c => c._id === data.comment._id);
          if (exists) return prev;
          // Add new comment and sort by creation date
          return [...prev, data.comment].sort((a, b) => 
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        });
      }
    };

    const handleCommentUpdated = (data: any) => {
      if (data.comment && data.comment.cardId === cardId) {
        setComments(prev => 
          prev.map(c => c._id === data.comment._id ? data.comment : c)
        );
      }
    };

    const handleCommentDeleted = (data: any) => {
      if (data.commentId) {
        setComments(prev => prev.filter(c => c._id !== data.commentId));
      }
    };

    // Register socket listeners
    socketService.onCommentAdded(handleCommentAdded);
    socketService.onCommentUpdated(handleCommentUpdated);
    socketService.onCommentDeleted(handleCommentDeleted);

    return () => {
      // Clean up listeners when component unmounts or cardId changes
      socketService.offCommentAdded(handleCommentAdded);
      socketService.offCommentUpdated(handleCommentUpdated);
      socketService.offCommentDeleted(handleCommentDeleted);
    };
  }, [cardId]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting || loading) continue;
          if (e.target === bottomRef.current && hasNext) {
            loadPage(page + 1);
          }
          if (e.target === topRef.current && hasPrev && root.scrollTop <= 0) {
            loadPage(page - 1);
          }
        }
      },
      { root, threshold: 0.1 }
    );
    if (topRef.current) io.observe(topRef.current);
    if (bottomRef.current) io.observe(bottomRef.current);
    return () => io.disconnect();
  }, [page, hasNext, hasPrev, loading]);

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto custom-scrollbar px-6">
      <div ref={topRef} />
      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment._id} className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                {(comment.author?.username || "U").charAt(0).toUpperCase()}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-gray-900 text-sm">{comment.author?.username || "Người dùng"}</span>
                <span className="text-xs text-gray-500">{new Date(comment.createdAt).toLocaleString('vi-VN')}</span>
              </div>
            </div>
            <div className="text-gray-800 text-sm">{comment.text}</div>
          </div>
        ))}
      </div>
      {loading && (
        <div className="text-center text-xs text-gray-500 py-3">Đang tải...</div>
      )}
      {!hasNext && !hasPrev && comments.length === 0 && (
        <div className="text-center text-xs text-gray-400 py-3">Chưa có bình luận</div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}





