import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Pencil, 
  Eraser, 
  PaintBucket, 
  Trash2, 
  Download, 
  Sparkles, 
  RotateCcw,
  ChevronRight,
  Info,
  X
} from 'lucide-react';
import Canvas, { CanvasHandle } from './components/Canvas';
import { AI_STYLES, AIStyle, generateMagicImage } from './lib/gemini';

const COLORS = [
  '#000000', '#808080', '#FFFFFF', '#FF0000', '#FF4500', '#FF8C00', 
  '#FFD700', '#FFFF00', '#ADFF2F', '#00FF00', '#32CD32', '#008000',
  '#00FFFF', '#00BFFF', '#0000FF', '#4B0082', '#8B008B', '#FF00FF',
  '#FF1493', '#FFC0CB', '#A52A2A', '#D2691E', '#F4A460', '#FFE4C4'
];

export default function App() {
  const canvasRef = useRef<CanvasHandle>(null);
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(5);
  const [tool, setTool] = useState<'brush' | 'eraser' | 'fill'>('brush');
  const [selectedStyle, setSelectedStyle] = useState<AIStyle>(AI_STYLES[0]);
  const [description, setDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [showInstructions, setShowInstructions] = useState(true);

  const handleClear = () => {
    if (confirm('Bé có muốn xóa hết để vẽ lại không?')) {
      canvasRef.current?.clear();
      setResultImage(null);
    }
  };

  const handleGenerate = async () => {
    if (!canvasRef.current) return;
    setIsGenerating(true);
    const sketch = canvasRef.current.getDataUrl();
    const result = await generateMagicImage(sketch, selectedStyle, description);
    setResultImage(result);
    setIsGenerating(false);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.download = 'tranh-cua-be.png';
    link.href = resultImage || canvasRef.current?.getDataUrl() || '';
    link.click();
  };

  return (
    <div className="h-screen w-screen grid grid-rows-[80px_1fr_100px] p-[15px] gap-[15px] bg-natural-bg">
      {/* Header */}
      <header className="flex justify-center items-center bg-natural-header rounded-[30px] shadow-[0_6px_0_#F4D06F]">
        <h1 className="text-[32px] font-bold text-natural-pink tracking-[1px] drop-shadow-[2px_2px_0_#FFF]">
          ✨ BÚT VẼ THẦN KÌ ✨
        </h1>
      </header>

      {/* Main Layout */}
      <div className="grid grid-cols-[200px_1fr_240px] gap-[15px] overflow-hidden">
        {/* Left Panel: Tools */}
        <aside className="panel-natural">
          <h3 className="font-bold text-base border-b-2 border-natural-border pb-1">🖍️ Công cụ</h3>
          <div className="grid grid-cols-2 gap-[10px]">
            <button 
              onClick={() => setTool('brush')}
              className={`tool-btn-natural text-2xl ${tool === 'brush' ? 'active' : ''}`}
            >
              ✏️
            </button>
            <button 
              onClick={() => setTool('eraser')}
              className={`tool-btn-natural text-2xl ${tool === 'eraser' ? 'active' : ''}`}
            >
              🧽
            </button>
            <button 
              onClick={() => setTool('fill')}
              className={`tool-btn-natural text-2xl ${tool === 'fill' ? 'active' : ''}`}
            >
              🪣
            </button>
            <button 
              onClick={() => setShowInstructions(true)}
              className="tool-btn-natural text-2xl"
            >
              ❓
            </button>
          </div>

          <div className="space-y-1 mt-2">
            <div className="flex justify-between text-[10px] font-bold text-natural-ink/60">
              <span>Nét vẽ</span>
              <span>{brushSize}</span>
            </div>
            <input 
              type="range" 
              min="1" max="50" 
              value={brushSize} 
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-natural-pink"
            />
          </div>

          <div className="grid grid-cols-4 gap-[6px] mt-2">
            {COLORS.slice(0, 16).map(c => (
              <button
                key={c}
                onClick={() => {
                  setColor(c);
                  if (tool === 'eraser') setTool('brush');
                }}
                className={`w-8 h-8 rounded-full border-2 transition-transform active:scale-90 ${color === c ? 'border-natural-ink scale-110' : 'border-black/10'}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </aside>

        {/* Center: Canvas */}
        <section className="bg-white border-[6px] border-dashed border-natural-canvas-border rounded-[30px] relative overflow-hidden">
          <Canvas 
            ref={canvasRef}
            color={color}
            brushSize={brushSize}
            tool={tool}
          />
          
          <AnimatePresence>
            {resultImage && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute inset-0 bg-white z-10 p-4"
              >
                <img 
                  src={resultImage} 
                  alt="AI Result" 
                  className="w-full h-full object-contain rounded-xl shadow-lg"
                  referrerPolicy="no-referrer"
                />
                <button 
                  onClick={() => setResultImage(null)}
                  className="absolute top-4 right-4 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-black/70 transition-colors"
                >
                  <X size={20} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {isGenerating && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center gap-4">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-16 h-16 bg-natural-pink rounded-full flex items-center justify-center shadow-lg"
              >
                <Sparkles className="text-white w-8 h-8" />
              </motion.div>
              <div className="text-center">
                <h3 className="text-xl font-bold text-natural-pink">Đang biến hóa...</h3>
                <p className="text-xs text-natural-ink/60">Phép thuật đang diễn ra!</p>
              </div>
            </div>
          )}
        </section>

        {/* Right Panel: AI */}
        <aside className="panel-natural">
          <h3 className="font-bold text-base border-b-2 border-natural-border pb-1">🤖 Sáng tạo AI</h3>
          <div className="flex flex-col gap-2 overflow-y-auto">
            {AI_STYLES.map(style => (
              <div
                key={style.id}
                onClick={() => setSelectedStyle(style)}
                className={`style-option-natural ${selectedStyle.id === style.id ? 'active' : ''}`}
              >
                <div className="w-[35px] h-[35px] rounded-[10px] bg-gray-100 flex items-center justify-center text-xl">
                  {style.icon}
                </div>
                <span className="font-bold text-sm">{style.name}</span>
              </div>
            ))}
          </div>

          <p className="mt-2 text-[12px] font-bold text-natural-ink/60">Bé muốn vẽ gì?</p>
          <textarea 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ví dụ: Một chú mèo đang bay..."
            className="w-full h-[60px] p-2 rounded-[15px] border-2 border-[#EEE] bg-[#F9F9F9] text-sm resize-none outline-none focus:border-natural-blue transition-all"
          />
        </aside>
      </div>

      {/* Footer Area */}
      <div className="grid grid-cols-[1fr_300px] gap-[15px]">
        <div className="flex items-center gap-[15px] bg-white/60 rounded-[20px] px-5">
          <div className="flex flex-col items-center text-[12px] font-bold">
            <span className="text-2xl">🖍️</span> 1. Vẽ
          </div>
          <div className="text-2xl opacity-30">➔</div>
          <div className="flex flex-col items-center text-[12px] font-bold">
            <span className="text-2xl">🤖</span> 2. Chọn AI
          </div>
          <div className="text-2xl opacity-30">➔</div>
          <div className="flex flex-col items-center text-[12px] font-bold">
            <span className="text-2xl">💬</span> 3. Mô tả
          </div>
          <div className="text-2xl opacity-30">➔</div>
          <div className="flex flex-col items-center text-[12px] font-bold">
            <span className="text-2xl">🎨</span> 4. Sáng tạo
          </div>
        </div>

        <div className="flex gap-[10px] items-center">
          <button 
            onClick={handleClear}
            className="btn-natural-secondary w-[60px] h-[60px] text-2xl"
          >
            🗑️
          </button>
          <button 
            onClick={handleDownload}
            className="btn-natural-secondary w-[60px] h-[60px] text-2xl"
          >
            💾
          </button>
          <button 
            onClick={handleGenerate}
            disabled={isGenerating}
            className="btn-natural-main flex-1 h-full text-[22px] disabled:opacity-50"
          >
            VẼ AI 🚀
          </button>
        </div>
      </div>

      {/* Instructions Modal (Simplified for theme) */}
      <AnimatePresence>
        {showInstructions && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[30px] p-8 max-w-md w-full shadow-2xl relative border-4 border-natural-border"
            >
              <button 
                onClick={() => setShowInstructions(false)}
                className="absolute top-4 right-4 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <X size={20} />
              </button>

              <div className="text-center mb-6">
                <h2 className="text-3xl font-bold text-natural-pink mb-2">Chào bé yêu! 👋</h2>
                <p className="text-natural-ink/60 font-medium">Cùng tạo ra những bức tranh thần kì nhé!</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4 p-3 bg-natural-pink-light/20 rounded-2xl">
                  <span className="text-3xl">🖍️</span>
                  <p className="font-bold text-sm">1. Bé hãy vẽ hình mình thích</p>
                </div>
                <div className="flex items-center gap-4 p-3 bg-natural-blue-light/20 rounded-2xl">
                  <span className="text-3xl">🤖</span>
                  <p className="font-bold text-sm">2. Chọn một phong cách AI</p>
                </div>
                <div className="flex items-center gap-4 p-3 bg-natural-green/10 rounded-2xl">
                  <span className="text-3xl">💬</span>
                  <p className="font-bold text-sm">3. Viết tên đồ vật bé vẽ</p>
                </div>
                <div className="flex items-center gap-4 p-3 bg-natural-coral/10 rounded-2xl">
                  <span className="text-3xl">🎨</span>
                  <p className="font-bold text-sm">4. Bấm "VẼ AI" để xem phép thuật</p>
                </div>
              </div>

              <button 
                onClick={() => setShowInstructions(false)}
                className="btn-natural-main w-full mt-6 py-3 text-xl"
              >
                Bắt đầu ngay!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
