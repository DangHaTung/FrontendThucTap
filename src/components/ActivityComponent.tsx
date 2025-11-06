import { useState, useEffect, useRef } from "react";
import { 
  Plus, 
  Edit3, 
  Calendar, 
  Tag, 
  User, 
  Archive, 
  RotateCcw, 
  CheckCircle2, 
  MessageCircle,
  CheckSquare,
  Square,
  Trash2
} from "lucide-react";
import { activitiesApi, type Activity } from "../api/activities";
import { formatDateTime } from "../utils/boardUtils";
import socketService from "../services/socketService";

interface ActivityComponentProps {
  cardId: string;
  pageSize?: number;
}

export default function ActivityComponent({ cardId, pageSize = 10 }: ActivityComponentProps) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(true);
  const [hasPrev, setHasPrev] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const topSentinelRef = useRef<HTMLDivElement | null>(null);
  const bottomSentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // reset when card changes
    setActivities([]);
    setPage(0);
    setHasPrev(false);
    setHasNext(true);
    loadPage(0, true);
    
    // Listen for new activities
    const handleActivityAdded = (newActivity: Activity) => {
      setActivities(prev => [newActivity, ...prev]);
    };
    
    socketService.onActivityAdded(handleActivityAdded);
    
    return () => {
      socketService.offActivityAdded(handleActivityAdded);
    };
  }, [cardId]);

  const loadPage = async (targetPage: number, initial = false) => {
    if (loading) return;
    try {
      setLoading(true);
      // Prefer server pagination, fallback to client if not supported
      let data: Activity[] = [];
      try {
        data = await activitiesApi.getActivitiesByCardPaginated(cardId, { limit: pageSize, skip: targetPage * pageSize });
      } catch {
        // Fallback: fetch all then slice
        const all = await activitiesApi.getActivitiesByCard(cardId);
        data = all.slice(targetPage * pageSize, targetPage * pageSize + pageSize);
      }

      // Replace list with only current page to hide off-screen items
      setActivities(data);
      setPage(targetPage);
      setHasPrev(targetPage > 0);
      setHasNext(data.length === pageSize);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi khi tải hoạt động");
    } finally {
      setLoading(false);
    }
  };

  // Intersection observers for top/bottom sentinels
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting || loading) continue;
          if (entry.target === bottomSentinelRef.current && hasNext) {
            const prevHeight = el.scrollHeight;
            loadPage(page + 1).then(() => {
              // keep user near top of new page to avoid jump
              requestAnimationFrame(() => {
                el.scrollTop = 1;
              });
            });
          }
          if (entry.target === topSentinelRef.current && hasPrev && el.scrollTop <= 0) {
            const prevHeight = el.scrollHeight;
            loadPage(page - 1).then(() => {
              // place user near bottom of new page for continuity
              requestAnimationFrame(() => {
                el.scrollTop = el.scrollHeight - el.clientHeight - 1;
              });
            });
          }
        }
      },
      { root: el, threshold: 0.1 }
    );
    if (topSentinelRef.current) observer.observe(topSentinelRef.current);
    if (bottomSentinelRef.current) observer.observe(bottomSentinelRef.current);
    return () => observer.disconnect();
  }, [page, hasNext, hasPrev, loading]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'card_created':
        return <Plus size={16} className="text-blue-600" />;
      case 'card_updated':
      case 'card_description_updated':
        return <Edit3 size={16} className="text-yellow-600" />;
      case 'card_due_date_set':
        return <Calendar size={16} className="text-purple-600" />;
      case 'card_label_added':
        return <Tag size={16} className="text-green-600" />;
      case 'card_assigned':
        return <User size={16} className="text-indigo-600" />;
      case 'card_archived':
        return <Archive size={16} className="text-red-600" />;
      case 'card_restored':
        return <RotateCcw size={16} className="text-green-600" />;
      case 'card_completed':
        return <CheckCircle2 size={16} className="text-green-600" />;
      case 'comment_added':
      case 'comment_updated':
      case 'comment_deleted':
        return <MessageCircle size={16} className="text-blue-600" />;
      case 'checklist_created':
        return <CheckSquare size={16} className="text-green-600" />;
      case 'checklist_item_added':
        return <Square size={16} className="text-gray-600" />;
      case 'checklist_item_completed':
        return <CheckSquare size={16} className="text-green-600" />;
      case 'checklist_item_deleted':
        return <Trash2 size={16} className="text-red-600" />;
      default:
        return <Edit3 size={16} className="text-gray-600" />;
    }
  };

  const getActivityText = (activity: Activity) => {
    const { userName, data } = activity;
    
    try {
      // Sử dụng description từ backend nếu có
      if (data && data.description) {
        return `${userName} ${data.description}`;
      }
      
      // Fallback cho các trường hợp không có description
      const { type } = activity;
      switch (type) {
        case 'card_created':
          return `${userName} đã tạo thẻ này`;
        
        case 'card_updated':
          return `${userName} đã cập nhật ${data && data.field === 'title' ? 'tiêu đề' : data && data.field || 'thông tin'}`;
        
        case 'card_description_updated':
          return `${userName} đã cập nhật mô tả`;
        
        case 'card_due_date_set':
          return `${userName} đã đặt hạn chót`;
        
        case 'card_assigned':
          return `${userName} đã giao việc`;
        
        case 'card_archived':
          return `${userName} đã lưu trữ thẻ này`;
        
        case 'card_restored':
          return `${userName} đã khôi phục thẻ này`;
        
        case 'card_completed':
          return `${userName} đã đánh dấu hoàn thành`;
         
        case 'comment_updated':
          return `${userName} đã chỉnh sửa bình luận`;
        
        case 'comment_deleted':
          return `${userName} đã xóa bình luận`;
        
        case 'checklist_created':
          return `${userName} đã tạo checklist`;
        
        case 'checklist_item_added':
          return `${userName} đã thêm item vào checklist`;
        
        case 'checklist_item_completed':
          return `${userName} đã hoàn thành item`;
        
        case 'checklist_item_deleted':
          return `${userName} đã xóa item khỏi checklist`;
        
        default:
          return `${userName} đã thực hiện hành động`;
      }
    } catch (error) {
      return `${userName} đã thực hiện hành động`;
    }
  };

  const getActivityDetails = (activity: Activity) => {
    const { type, data } = activity;
    
    try {
      switch (type) {
        case 'card_created':
          return data && data.listName ? `trong danh sách ${data.listName}` : '';
        
        case 'card_updated':
          if (data && data.field === 'title') {
            return `từ "${data.oldValue}" thành "${data.newValue}"`;
          }
          return '';
        
        case 'card_description_updated':
          return data && data.newValue ? `"${data.newValue.substring(0, 50)}${data.newValue.length > 50 ? '...' : ''}"` : '';
        
        case 'card_due_date_set':
          return data && data.newValue ? formatDateTime(data.newValue) : '';
        
        case 'card_label_added':
          return data && data.newValue && Array.isArray(data.newValue) && data.newValue.length > 0 ? data.newValue.join(', ') : '';
        
        case 'card_assigned':
          return data && data.newValue && Array.isArray(data.newValue) && data.newValue.length > 0 ? `${data.newValue.length} người` : '';
        
        case 'comment_added':
          return data && data.commentText ? `"${data.commentText.substring(0, 50)}${data.commentText.length > 50 ? '...' : ''}"` : '';
        
        case 'checklist_created':
          return data && data.checklistTitle ? `"${data.checklistTitle}"` : '';
        
        case 'checklist_item_added':
          return data && data.itemText ? `"${data.itemText}"` : '';
        
        case 'checklist_item_completed':
          return data && data.itemText ? `"${data.itemText}"` : '';
        
        case 'checklist_item_deleted':
          return data && data.itemText ? `"${data.itemText}"` : '';
        
        default:
          return '';
      }
    } catch (error) {
      return '';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
      <div ref={topSentinelRef} />
      {activities.length === 0 ? (
        <div className="text-gray-500 text-sm text-center py-4">
          Chưa có hoạt động nào
        </div>
      ) : (
        activities.map((activity) => {
          try {
            const details = getActivityDetails(activity);
            
            return (
            <div key={activity._id} className="flex items-start gap-3">
              {/* User Avatar */}
              <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-700 flex-shrink-0">
                {activity.userAvatar ? (
                  <img 
                    src={activity.userAvatar} 
                    alt={activity.userName}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  activity.userName.charAt(0).toUpperCase()
                )}
              </div>
              
              {/* Activity Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  {getActivityIcon(activity.type)}
                  <span className="text-sm text-gray-800">
                    {getActivityText(activity)}
                  </span>
                </div>
                
                {details && (
                  <div className="text-xs text-gray-600 ml-6 mb-1">
                    {details}
                  </div>
                )}
                
                <div className="text-xs text-gray-500 ml-6">
                  {formatDateTime(activity.createdAt)}
                </div>
              </div>
            </div>
          );
          } catch (error) {
            return (
              <div key={activity._id} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-red-200 flex items-center justify-center text-sm font-medium text-red-700 flex-shrink-0">
                  !
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-red-600">
                    Lỗi hiển thị hoạt động: {activity.type}
                  </div>
                </div>
              </div>
            );
          }
        })
      )}
      {loading && (
        <div className="flex items-center justify-center py-3 text-xs text-gray-500">Đang tải...</div>
      )}
      {!hasNext && !hasPrev && activities.length > 0 && (
        <div className="text-center text-xs text-gray-400 py-2">Đã hiển thị hết hoạt động</div>
      )}
      <div ref={bottomSentinelRef} />
    </div>
  );
}

