import React, { useState } from "react";
import { Check, Plus, X, Trash2 } from "lucide-react";
import { checklistsApi, type Checklist } from "../api/checklists";

interface ChecklistComponentProps {
  cardId: string;
  onProgressChange?: (completed: number, total: number) => void;
}

export default function ChecklistComponent({ cardId, onProgressChange }: ChecklistComponentProps) {
  const [checklists, setChecklists] = useState<Checklist[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // State cho việc tạo checklist mới
  const [showNewChecklist, setShowNewChecklist] = useState(false);
  const [newChecklistTitle, setNewChecklistTitle] = useState("");
  
  // State cho việc tạo item mới
  const [showNewItem, setShowNewItem] = useState<string | null>(null);
  const [newItemText, setNewItemText] = useState("");
  
  // State cho việc edit checklist title
  const [editingChecklist, setEditingChecklist] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  // Load checklists khi component mount
  React.useEffect(() => {
    loadChecklists();
  }, [cardId]);

  // Tính progress và gọi callback
  React.useEffect(() => {
    const totalItems = checklists.reduce((total, checklist) => total + checklist.items.length, 0);
    const completedItems = checklists.reduce((total, checklist) => 
      total + checklist.items.filter(item => item.completed).length, 0
    );
    onProgressChange?.(completedItems, totalItems);
  }, [checklists, onProgressChange]);

  const loadChecklists = async () => {
    try {
      setLoading(true);
      const data = await checklistsApi.getChecklistsByCard(cardId);
      setChecklists(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi khi tải checklist");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateChecklist = async () => {
    if (!newChecklistTitle.trim()) return;
    
    try {
      const newChecklist = await checklistsApi.createChecklist(cardId, {
        title: newChecklistTitle
      });
      setChecklists([...checklists, newChecklist]);
      setNewChecklistTitle("");
      setShowNewChecklist(false);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi khi tạo checklist");
    }
  };

  const handleDeleteChecklist = async (checklistId: string) => {
    if (!window.confirm("Bạn có chắc muốn xóa checklist này?")) return;
    
    try {
      await checklistsApi.deleteChecklist(checklistId);
      setChecklists(checklists.filter(c => c._id !== checklistId));
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi khi xóa checklist");
    }
  };

  const handleUpdateChecklistTitle = async (checklistId: string) => {
    if (!editingTitle.trim()) {
      setEditingChecklist(null);
      return;
    }
    
    try {
      const updated = await checklistsApi.updateChecklist(checklistId, {
        title: editingTitle
      });
      setChecklists(checklists.map(c => c._id === checklistId ? updated : c));
      setEditingChecklist(null);
      setEditingTitle("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi khi cập nhật checklist");
    }
  };

  const handleCreateItem = async (checklistId: string) => {
    if (!newItemText.trim()) return;
    
    try {
      const newItem = await checklistsApi.createChecklistItem(checklistId, {
        text: newItemText
      });
      
      setChecklists(checklists.map(checklist => 
        checklist._id === checklistId 
          ? { ...checklist, items: [...checklist.items, newItem] }
          : checklist
      ));
      
      setNewItemText("");
      setShowNewItem(null);
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi khi tạo item");
    }
  };

  const handleToggleItem = async (itemId: string, completed: boolean) => {
    try {
      const updated = await checklistsApi.updateChecklistItem(itemId, { completed });
      
      setChecklists(checklists.map(checklist => ({
        ...checklist,
        items: checklist.items.map(item => 
          item._id === itemId ? updated : item
        )
      })));
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi khi cập nhật item");
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!window.confirm("Bạn có chắc muốn xóa item này?")) return;
    
    try {
      await checklistsApi.deleteChecklistItem(itemId);
      
      setChecklists(checklists.map(checklist => ({
        ...checklist,
        items: checklist.items.filter(item => item._id !== itemId)
      })));
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi khi xóa item");
    }
  };

  const calculateProgress = (checklist: Checklist) => {
    if (checklist.items.length === 0) return 0;
    const completed = checklist.items.filter(item => item.completed).length;
    return Math.round((completed / checklist.items.length) * 100);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Checklist List */}
      {checklists.map((checklist) => {
        const progress = calculateProgress(checklist);
        
        return (
          <div key={checklist._id} className="bg-gray-50 rounded-lg p-4">
            {/* Checklist Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 flex-1">
                <Check size={16} className="text-gray-600" />
                {editingChecklist === checklist._id ? (
                  <input
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    onBlur={() => handleUpdateChecklistTitle(checklist._id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleUpdateChecklistTitle(checklist._id);
                      if (e.key === "Escape") {
                        setEditingChecklist(null);
                        setEditingTitle("");
                      }
                    }}
                    className="flex-1 text-sm font-medium border border-blue-400 rounded px-2 py-1 outline-none"
                    autoFocus
                  />
                ) : (
                  <h3
                    onClick={() => {
                      setEditingChecklist(checklist._id);
                      setEditingTitle(checklist.title);
                    }}
                    className="text-sm font-medium text-gray-800 cursor-pointer hover:bg-gray-200 px-2 py-1 rounded"
                  >
                    {checklist.title}
                  </h3>
                )}
                <span className="text-xs text-gray-500">
                  {checklist.items.filter(item => item.completed).length}/{checklist.items.length}
                </span>
              </div>
              <button
                onClick={() => handleDeleteChecklist(checklist._id)}
                className="text-gray-400 hover:text-red-500 p-1"
              >
                <Trash2 size={14} />
              </button>
            </div>

            {/* Progress Bar */}
            {checklist.items.length > 0 && (
              <div className="mb-3">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <span className="text-xs text-gray-500 mt-1">{progress}%</span>
              </div>
            )}

            {/* Checklist Items */}
            <div className="space-y-2">
              {checklist.items.map((item) => (
                <div key={item._id} className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleItem(item._id, !item.completed)}
                    className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                      item.completed
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'border-gray-300 hover:border-green-400'
                    }`}
                  >
                    {item.completed && <Check size={10} />}
                  </button>
                  <span
                    className={`flex-1 text-sm ${
                      item.completed ? 'line-through text-gray-500' : 'text-gray-800'
                    }`}
                  >
                    {item.text}
                  </span>
                  <button
                    onClick={() => handleDeleteItem(item._id)}
                    className="text-gray-400 hover:text-red-500 p-1"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}

              {/* Add Item */}
              {showNewItem === checklist._id ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-gray-300 rounded"></div>
                  <input
                    value={newItemText}
                    onChange={(e) => setNewItemText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreateItem(checklist._id);
                      if (e.key === "Escape") {
                        setShowNewItem(null);
                        setNewItemText("");
                      }
                    }}
                    placeholder="Nhập item mới..."
                    className="flex-1 text-sm border border-gray-300 rounded px-2 py-1 outline-none"
                    autoFocus
                  />
                  <button
                    onClick={() => handleCreateItem(checklist._id)}
                    className="text-green-600 hover:text-green-700 p-1"
                  >
                    <Check size={12} />
                  </button>
                  <button
                    onClick={() => {
                      setShowNewItem(null);
                      setNewItemText("");
                    }}
                    className="text-gray-400 hover:text-red-500 p-1"
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowNewItem(checklist._id)}
                  className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm"
                >
                  <Plus size={12} />
                  <span>Thêm item</span>
                </button>
              )}
            </div>
          </div>
        );
      })}

      {/* Add Checklist */}
      {showNewChecklist ? (
        <div className="bg-gray-50 rounded-lg p-4">
          <input
            value={newChecklistTitle}
            onChange={(e) => setNewChecklistTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreateChecklist();
              if (e.key === "Escape") {
                setShowNewChecklist(false);
                setNewChecklistTitle("");
              }
            }}
            placeholder="Nhập tên checklist..."
            className="w-full text-sm border border-gray-300 rounded px-3 py-2 outline-none"
            autoFocus
          />
          <div className="flex items-center gap-2 mt-2">
            <button
              onClick={handleCreateChecklist}
              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded"
            >
              Thêm
            </button>
            <button
              onClick={() => {
                setShowNewChecklist(false);
                setNewChecklistTitle("");
              }}
              className="px-3 py-1 text-gray-500 hover:text-gray-700 text-sm"
            >
              Hủy
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowNewChecklist(true)}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm p-2 hover:bg-gray-50 rounded"
        >
          <Plus size={16} />
          <span>Thêm checklist</span>
        </button>
      )}
    </div>
  );
}

