import  { useState, useEffect } from "react";
import { X, Archive, RotateCcw, Calendar } from "lucide-react";
import { listsApi } from "../api/lists";
import { cardsApi } from "../api/cards";
import type { List } from "../api/lists";
import type { Card } from "../api/cards";

interface ArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  boardId: string;
  onRestoreList?: () => void;
  onRestoreCard?: () => void;
}

export default function ArchiveModal({ 
  isOpen, 
  onClose, 
  boardId, 
  onRestoreList, 
  onRestoreCard 
}: ArchiveModalProps) {
  const [activeTab, setActiveTab] = useState<'lists' | 'cards'>('lists');
  const [archivedLists, setArchivedLists] = useState<List[]>([]);
  const [archivedCards, setArchivedCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadArchivedData();
    }
  }, [isOpen, boardId]);

  const loadArchivedData = async () => {
    setLoading(true);
    try {
      const [lists, cards] = await Promise.all([
        listsApi.getArchivedLists(boardId),
        cardsApi.getArchivedCards(boardId)
      ]);
      setArchivedLists(lists);
      setArchivedCards(cards);
    } catch (error) {
      console.error('Error loading archived data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreList = async (listId: string) => {
    try {
      await listsApi.restoreList(boardId, listId);
      setArchivedLists(prev => prev.filter(list => list._id !== listId));
      onRestoreList?.();
    } catch (error) {
      console.error('Error restoring list:', error);
    }
  };

  const handleRestoreCard = async (cardId: string) => {
    try {
      await cardsApi.restoreCard(cardId);
      setArchivedCards(prev => prev.filter(card => card._id !== cardId));
      onRestoreCard?.();
    } catch (error) {
      console.error('Error restoring card:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Archive className="text-blue-600" size={24} />
            <h2 className="text-xl font-bold text-gray-800">Kho lưu trữ</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('lists')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'lists'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Danh sách ({archivedLists.length})
          </button>
          <button
            onClick={() => setActiveTab('cards')}
            className={`px-6 py-3 font-medium transition-colors ${
              activeTab === 'cards'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Thẻ ({archivedCards.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <>
              {activeTab === 'lists' && (
                <div className="space-y-4">
                  {archivedLists.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Archive size={48} className="mx-auto mb-4 text-gray-300" />
                      <p>Không có danh sách nào được lưu trữ</p>
                    </div>
                  ) : (
                    archivedLists.map((list) => (
                      <div
                        key={list._id}
                        className="bg-gray-50 rounded-xl p-4 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <Archive size={20} className="text-gray-500" />
                          <div>
                            <h3 className="font-medium text-gray-800">{list.title}</h3>
                            <p className="text-sm text-gray-500 flex items-center gap-1">
                              <Calendar size={14} />
                              Lưu trữ: {formatDate(list.archivedAt!)}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleRestoreList(list._id)}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                        >
                          <RotateCcw size={16} />
                          Khôi phục
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'cards' && (
                <div className="space-y-4">
                  {archivedCards.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <Archive size={48} className="mx-auto mb-4 text-gray-300" />
                      <p>Không có thẻ nào được lưu trữ</p>
                    </div>
                  ) : (
                    archivedCards.map((card) => (
                      <div
                        key={card._id}
                        className="bg-gray-50 rounded-xl p-4 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <Archive size={20} className="text-gray-500" />
                          <div>
                            <h3 className="font-medium text-gray-800">{card.title}</h3>
                            <p className="text-sm text-gray-500 flex items-center gap-1">
                              <Calendar size={14} />
                              Lưu trữ: {formatDate(card.archivedAt!)}
                            </p>
                            {card.description && (
                              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                {card.description}
                              </p>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handleRestoreCard(card._id)}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                        >
                          <RotateCcw size={16} />
                          Khôi phục
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
