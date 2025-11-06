import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { boardsApi, type Board } from "../../api/boards";
import { X, Palette, Image } from "lucide-react";
import BoardSection from "../../components/BoardSection";

const BACKGROUND_COLORS = [
  { name: "Ocean Blue", value: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" },
  { name: "Sunset", value: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)" },
  { name: "Fresh Mint", value: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)" },
  { name: "Green Garden", value: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)" },
  { name: "Pink Dream", value: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)" },
  { name: "Deep Space", value: "linear-gradient(135deg, #30cfd0 0%, #330867 100%)" },
  { name: "Soft Cloud", value: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)" },
  { name: "Autumn", value: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)" },
];

const BACKGROUND_IMAGES = [
  "https://images.unsplash.com/photo-1557683316-973673baf926?w=800&q=80",
  "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&q=80",
  "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
  "https://images.unsplash.com/photo-1557683311-eac922347aa1?w=800&q=80",
  "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&q=80",
];

interface ExtendedBoard extends Board {
  backgroundColor?: string;
  backgroundImage?: string;
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  const [ownedBoards, setOwnedBoards] = useState<ExtendedBoard[]>([]);
  const [joinedBoards, setJoinedBoards] = useState<ExtendedBoard[]>([]);
  const [loading, setLoading] = useState(true);
  const [ownedLoading, setOwnedLoading] = useState(false);
  const [joinedLoading, setJoinedLoading] = useState(false);
  const [ownedError, setOwnedError] = useState<string | null>(null);
  const [joinedError, setJoinedError] = useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState("");
  const [backgroundType, setBackgroundType] = useState<"color" | "image">("color");
  const [selectedColor, setSelectedColor] = useState(BACKGROUND_COLORS[0].value);
  const [selectedImage, setSelectedImage] = useState("");

  useEffect(() => {
    fetchAllBoards();
  }, []);

  const fetchAllBoards = async () => {
    try {
      setLoading(true);
      setOwnedError(null);
      setJoinedError(null);
      
      const [ownedData, joinedData] = await Promise.all([
        boardsApi.getOwnedBoards(),
        boardsApi.getJoinedBoards()
      ]);
      
      const ownedWithBackground = ownedData.map((board) => {
        const savedBg = localStorage.getItem(`board-bg-${board._id}`);
        if (savedBg) {
          try {
            const bg = JSON.parse(savedBg);
            if (typeof bg === 'string') {
              return { ...board, backgroundImage: bg };
            }
            return { ...board, ...bg };
          } catch {
            return { ...board, backgroundImage: savedBg };
          }
        }
        return board;
      });

      const joinedWithBackground = joinedData.map((board) => {
        const savedBg = localStorage.getItem(`board-bg-${board._id}`);
        if (savedBg) {
          try {
            const bg = JSON.parse(savedBg);
            if (typeof bg === 'string') {
              return { ...board, backgroundImage: bg };
            }
            return { ...board, ...bg };
          } catch {
            return { ...board, backgroundImage: savedBg };
          }
        }
        return board;
      });
      
      setOwnedBoards(ownedWithBackground);
      setJoinedBoards(joinedWithBackground);
    } catch (err: any) {
      setOwnedError(err.message || "Không thể tải danh sách bảng");
    } finally {
      setLoading(false);
    }
  };

  const fetchOwnedBoards = async () => {
    try {
      setOwnedLoading(true);
      setOwnedError(null);
      const data = await boardsApi.getOwnedBoards();
      
      const boardsWithBackground = data.map((board) => {
        const savedBg = localStorage.getItem(`board-bg-${board._id}`);
        if (savedBg) {
          try {
            const bg = JSON.parse(savedBg);
            if (typeof bg === 'string') {
              return { ...board, backgroundImage: bg };
            }
            return { ...board, ...bg };
          } catch {
            return { ...board, backgroundImage: savedBg };
          }
        }
        return board;
      });
      
      setOwnedBoards(boardsWithBackground);
    } catch (err: any) {
      setOwnedError(err.message || "Không thể tải bảng của bạn");
    } finally {
      setOwnedLoading(false);
    }
  };

  const fetchJoinedBoards = async () => {
    try {
      setJoinedLoading(true);
      setJoinedError(null);
      const data = await boardsApi.getJoinedBoards();
      
      const boardsWithBackground = data.map((board) => {
        const savedBg = localStorage.getItem(`board-bg-${board._id}`);
        if (savedBg) {
          try {
            const bg = JSON.parse(savedBg);
            if (typeof bg === 'string') {
              return { ...board, backgroundImage: bg };
            }
            return { ...board, ...bg };
          } catch {
            return { ...board, backgroundImage: savedBg };
          }
        }
        return board;
      });
      
      setJoinedBoards(boardsWithBackground);
    } catch (err: any) {
      setJoinedError(err.message || "Không thể tải bảng được mời");
    } finally {
      setJoinedLoading(false);
    }
  };

  const handleCreateBoard = async () => {
    if (!newBoardTitle.trim()) {
      alert("Vui lòng nhập tên bảng");
      return;
    }

    try {
      const newBoard = await boardsApi.createBoard({ title: newBoardTitle });
      
      const backgroundData = {
        backgroundColor: backgroundType === "color" ? selectedColor : undefined,
        backgroundImage: backgroundType === "image" ? selectedImage : undefined,
      };
      localStorage.setItem(`board-bg-${newBoard._id}`, JSON.stringify(backgroundData));
      
      setOwnedBoards([...ownedBoards, { ...newBoard, ...backgroundData }]);
      
      resetModalState();
      setShowCreateModal(false);
    } catch (err) {
      alert("Không thể tạo bảng");
    }
  };

  const resetModalState = () => {
    setNewBoardTitle("");
    setSelectedColor(BACKGROUND_COLORS[0].value);
    setSelectedImage("");
    setBackgroundType("color");
  };

  const handleDeleteBoard = async (boardId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!window.confirm("Bạn có chắc muốn xóa bảng này?")) {
      return;
    }

    try {
      await boardsApi.deleteBoard(boardId);
      setOwnedBoards(ownedBoards.filter((b) => b._id !== boardId));
      localStorage.removeItem(`board-bg-${boardId}`);
    } catch (err) {
      alert("Không thể xóa bảng");
    }
  };

  const handleOpenBoard = (board: ExtendedBoard) => {
    if (board.backgroundImage) {
      localStorage.setItem(`board-bg-${board._id}`, board.backgroundImage);
    } else if (board.backgroundColor) {
      localStorage.setItem(`board-bg-${board._id}`, BACKGROUND_IMAGES[0]);
    }
    navigate(`/boards/${board._id}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Page Header */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Bảng của bạn</h1>
              <p className="text-gray-600">
                {loading ? "Đang tải..." : `${ownedBoards.length + joinedBoards.length} ${ownedBoards.length + joinedBoards.length === 1 ? "bảng" : "bảng"} tổng cộng`}
              </p>
            </div>
          </div>
        </div>

        {/* Owned Boards Section */}
        <BoardSection
          title="Bảng của tôi"
          boards={ownedBoards}
          loading={ownedLoading}
          error={ownedError}
          onRefresh={fetchOwnedBoards}
          onCreateBoard={() => setShowCreateModal(true)}
          onOpenBoard={handleOpenBoard}
          onDeleteBoard={handleDeleteBoard}
          showCreateButton={true}
          emptyMessage="Chưa có bảng nào"
          emptyDescription="Tạo bảng đầu tiên để tổ chức công việc và quản lý dự án của bạn"
          isOwnedSection={true}
        />

        {/* Joined Boards Section */}
        <BoardSection
          title="Bảng được mời"
          boards={joinedBoards}
          loading={joinedLoading}
          error={joinedError}
          onRefresh={fetchJoinedBoards}
          onCreateBoard={() => setShowCreateModal(true)}
          onOpenBoard={handleOpenBoard}
          showCreateButton={false}
          emptyMessage="Chưa được mời vào bảng nào"
          emptyDescription="Bạn sẽ thấy các bảng mà người khác mời bạn tham gia ở đây"
          isOwnedSection={false}
        />
      </main>

      {/* Create Board Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slideUp">
            <div className="p-8">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-gray-900">Tạo bảng mới</h2>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    resetModalState();
                  }}
                  className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2.5 rounded-xl transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Preview */}
              <div className="mb-8">
                <label className="block text-sm font-bold text-gray-700 mb-3">
                  Xem trước
                </label>
                <div
                  className="h-44 rounded-2xl overflow-hidden shadow-xl relative"
                  style={{
                    background:
                      backgroundType === "image" && selectedImage
                        ? `url(${selectedImage})`
                        : selectedColor,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                  <div className="relative h-full p-6 flex items-end">
                    <p className="text-white text-2xl font-bold drop-shadow-lg">
                      {newBoardTitle || "Bảng chưa có tên"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Title Input */}
              <div className="mb-8">
                <label className="block text-sm font-bold text-gray-700 mb-3">
                  Tên bảng <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newBoardTitle}
                  onChange={(e) => setNewBoardTitle(e.target.value)}
                  placeholder="vd: Chiến dịch Marketing Q4, Phát triển sản phẩm..."
                  className="w-full px-5 py-4 border-2 border-gray-300 rounded-xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all text-gray-900 font-medium text-lg"
                  autoFocus
                  maxLength={50}
                />
                <p className="text-sm text-gray-500 mt-2 font-medium">
                  {newBoardTitle.length}/50 ký tự
                </p>
              </div>

              {/* Background Type Tabs */}
              <div className="mb-8">
                <label className="block text-sm font-bold text-gray-700 mb-3">
                  Loại nền
                </label>
                <div className="flex gap-3 bg-gray-100 p-2 rounded-xl">
                  <button
                    onClick={() => setBackgroundType("color")}
                    className={`flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-semibold transition-all ${
                      backgroundType === "color"
                        ? "bg-white text-blue-600 shadow-lg scale-105"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    <Palette size={20} strokeWidth={2.5} />
                    Màu gradient
                  </button>
                  <button
                    onClick={() => setBackgroundType("image")}
                    className={`flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-semibold transition-all ${
                      backgroundType === "image"
                        ? "bg-white text-blue-600 shadow-lg scale-105"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    <Image size={20} strokeWidth={2.5} />
                    Hình ảnh
                  </button>
                </div>
              </div>

              {/* Color Selection */}
              {backgroundType === "color" && (
                <div className="mb-8">
                  <label className="block text-sm font-bold text-gray-700 mb-3">
                    Chọn gradient
                  </label>
                  <div className="grid grid-cols-4 gap-4">
                    {BACKGROUND_COLORS.map((color) => (
                      <button
                        key={color.value}
                        onClick={() => setSelectedColor(color.value)}
                        className={`h-20 rounded-xl transition-all shadow-lg hover:shadow-xl ${
                          selectedColor === color.value
                            ? "ring-4 ring-blue-500 ring-offset-4 scale-110"
                            : "hover:scale-105"
                        }`}
                        style={{ background: color.value }}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Image Selection */}
              {backgroundType === "image" && (
                <div className="mb-8">
                  <label className="block text-sm font-bold text-gray-700 mb-3">
                    Chọn hình ảnh
                  </label>
                  <div className="grid grid-cols-3 gap-4">
                    {BACKGROUND_IMAGES.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(img)}
                        className={`h-28 rounded-xl overflow-hidden transition-all shadow-lg hover:shadow-xl ${
                          selectedImage === img
                            ? "ring-4 ring-blue-500 ring-offset-4 scale-110"
                            : "hover:scale-105"
                        }`}
                      >
                        <img
                          src={img}
                          alt={`Nền ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-4 pt-6 border-t-2 border-gray-100">
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    resetModalState();
                  }}
                  className="px-8 py-3 text-gray-700 hover:bg-gray-100 rounded-xl font-semibold transition-colors"
                >
                  Hủy
                </button>
                <button
                  onClick={handleCreateBoard}
                  disabled={!newBoardTitle.trim()}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed text-white rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl disabled:shadow-none hover:scale-105 disabled:scale-100"
                >
                  Tạo bảng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.25s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
    </div>
  );
};

export default Dashboard;