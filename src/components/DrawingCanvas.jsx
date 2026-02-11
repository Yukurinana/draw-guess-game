import { useState, useEffect, useRef } from 'react';

export default function DrawingCanvas({ isDrawing, isCurrentPlayer }) {
  const canvasRef = useRef(null);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(3);
  const [isEraser, setIsEraser] = useState(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  // 颜色选项 - 莫兰迪色系
  const colors = [
    '#4A4A5E', '#FFFFFF', '#FF9AA2', '#FFB7B2', '#FFD89B',
    '#F9E4B7', '#C8F0E5', '#B8E6CF', '#88D8B0', '#F5D0CC',
    '#E8B4BC', '#C5E0F0', '#B8D4E3', '#A7C7D7', '#D4A5A5'
  ];

  useEffect(() => {
    // 初始化画布
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    if (canvas && ctx) {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;

      // 填充白色背景（保存时需要）
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  }, []);

  // 获取鼠标/触摸位置
  const getPosition = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    if (e.touches) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  // 开始绘制
  const startDraw = (e) => {
    if (!isDrawing || !isCurrentPlayer) return;
    e.preventDefault();

    const pos = getPosition(e);
    setIsMouseDown(true);
    lastPosRef.current = pos;

    // 画一个点
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.fillStyle = isEraser ? '#ffffff' : color;
    ctx.arc(pos.x, pos.y, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  // 绘制
  const draw = (e) => {
    if (!isMouseDown || !isDrawing || !isCurrentPlayer) return;
    e.preventDefault();

    const pos = getPosition(e);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    ctx.beginPath();
    ctx.strokeStyle = isEraser ? '#ffffff' : color;
    ctx.lineWidth = brushSize;
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();

    lastPosRef.current = pos;
  };

  // 停止绘制
  const stopDraw = () => {
    setIsMouseDown(false);
  };

  // 清空画布
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="canvas-container">
      <canvas
        ref={canvasRef}
        onMouseDown={startDraw}
        onMouseMove={draw}
        onMouseUp={stopDraw}
        onMouseLeave={stopDraw}
        onTouchStart={startDraw}
        onTouchMove={draw}
        onTouchEnd={stopDraw}
        className="drawing-canvas"
        style={!isCurrentPlayer ? { pointerEvents: 'none' } : {}}
      />

      {/* 工具栏 */}
      <div className="canvas-tools">
        <div className="color-palette">
          {colors.map((c) => (
            <button
              key={c}
              className={`color-btn ${color === c && !isEraser ? 'active' : ''}`}
              style={{ backgroundColor: c }}
              onClick={() => {
                setColor(c);
                setIsEraser(false);
              }}
              disabled={!isDrawing || !isCurrentPlayer}
              title={c}
            />
          ))}
        </div>

        <div className="brush-controls">
          <input
            type="range"
            min="1"
            max="30"
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            disabled={!isDrawing || !isCurrentPlayer}
            className="brush-size-slider"
          />
          <span className="brush-size-label">{brushSize}px</span>
        </div>

        <div className="tool-buttons">
          <button
            className={`tool-btn ${isEraser ? 'active' : ''}`}
            onClick={() => setIsEraser(!isEraser)}
            disabled={!isDrawing || !isCurrentPlayer}
          >
            橡皮擦
          </button>
          <button
            className="tool-btn clear-btn"
            onClick={clearCanvas}
            disabled={!isDrawing || !isCurrentPlayer}
          >
            清空
          </button>
        </div>
      </div>
    </div>
  );
}
