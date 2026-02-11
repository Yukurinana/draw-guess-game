# 🎨 你画我猜 (Draw and Guess Game)

一个基于 React + Vite 开发的"你画我猜"网页游戏，支持单人游玩和 AI 玩家对战。

## 📋 游戏规则

- 每位玩家轮流画画和猜词（共 12 轮）
- 画画时间 30 秒，猜词时间 10 秒
- 每个 AI 玩家都会进行猜测
- 猜对得 1 分
- 支持配置大模型 API 提升 AI 智能

## 🚀 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

游戏将在 `http://localhost:5173` 运行

## 🤖 AI 配置

游戏支持使用大模型 API 来提高 AI 玩家的智商，可选的 AI 提供商包括：

### 默认模式（模拟）
无需任何配置，AI 会随机猜测，适合快速体验。

### 智谱 AI (GLM-4)
1. 复制 `.env.example` 文件并重命名为 `.env`
2. 在 `.env` 中配置：
   ```
   VITE_AI_PROVIDER=zhipu
   VITE_ZHIPU_API_KEY=你的智谱API密钥
   VITE_ZHIPU_MODEL=glm-4-flash
   ```

### OpenAI
在 `.env` 中配置：
```
VITE_AI_PROVIDER=openai
VITE_OPENAI_API_KEY=你的OpenAI API密钥
VITE_OPENAI_MODEL=gpt-3.5-turbo
```

### 通义千问
在 `.env` 中配置：
```
VITE_AI_PROVIDER=qwen
VITE_QWEN_API_KEY=你的通义千问API密钥
VITE_QWEN_MODEL=qwen-turbo
```

### 自定义 API
如果使用其他兼容 OpenAI 格式的 API，配置：
```
VITE_AI_PROVIDER=custom
VITE_CUSTOM_API_URL=你的API地址
VITE_CUSTOM_API_KEY=你的API密钥
VITE_CUSTOM_MODEL=模型名称
```

## 📁 项目结构

```
draw-guess-game/
├── src/
│   ├── components/
│   │   └── DrawingCanvas.jsx      # 画布组件
│   ├── hooks/
│   │   └── useGameLogic.jsx       # 游戏逻辑 Hook
│   ├── services/
│   │   └── aiGuessingService.jsx  # AI 猜测服务
│   ├── config/
│   │   └── config.jsx             # 配置管理
│   ├── data/
│   │   └── wordBank.json          # 词语库
│   ├── App.jsx                    # 主应用
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .env.example                   # 环境变量配置示例
└── vite.config.js
```

## 🎮 游戏特性

1. **流畅的绘画体验**
   - 支持多种颜色
   - 可调节画笔大小
   - 橡皮擦功能
   - 触摸屏支持

2. **智能 AI 对战**
   - 多个 AI 玩家同时猜测
   - 可配置的大模型 API 支持
   - 模拟模式无需配置即可运行

3. **响应式设计**
   - 适配桌面和移动设备
   - 精美的渐变 UI
   - 流畅的动画效果

4. **游戏状态管理**
   - 轮流画画和猜测机制
   - 实时计分系统
   - 回合进度显示

## 🔧 技术栈

- React 18
- Vite
- Canvas API
- CSS3 (渐变、动画)

## 📝 开发计划

- [ ] 支持在线多人游戏（WebSocket）
- [ ] 自定义词库功能
- [ ] 游戏历史记录
- [ ] 成就系统
- [ ] 语音提示功能

## 📄 许可证

MIT License

---

**提示**: 如需使用大模型 API，请确保已创建 `.env` 文件并配置正确的 API 密钥。未配置时游戏将使用模拟模式运行。
