import { useState, useEffect, useRef } from 'react';
import DrawingCanvas from './components/DrawingCanvas';
import { useGameLogic, GameState } from './hooks/useGameLogic';
import { aiGuessingService } from './services/aiGuessingService';
import { configManager } from './config/config';
import wordBank from './data/wordBank.json';
import './App.css';

console.log('App.jsx 加载中...');

// 初始化AI服务
try {
  configManager.initAIService();
  console.log('AI服务初始化成功');
} catch (error) {
  console.error('AI服务初始化失败:', error);
}

function App() {
  const {
    gameState,
    currentWord,
    currentWordCategory,
    currentDrawer,
    players,
    roundPlayers,
    timeLeft,
    round,
    maxRounds,
    startGame,
    playerGuessedCorrect,
    cleanup,
    startGuessingRound,
    startDrawingRound
  } = useGameLogic(wordBank);

  const [guessInput, setGuessInput] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [showWordHint, setShowWordHint] = useState(false);
  const [aiGuessingInProgress, setAiGuessingInProgress] = useState(new Set());
  const chatEndRef = useRef(null);

  // 当前玩家是否是画画的人
  const isCurrentPlayerDrawer = currentDrawer === 0;
  const isGuessingPhase = gameState === GameState.GUESSING;
  const currentPlayer = players[0];

  // 渲染带掩码的词语（给猜题者看）
  const renderMaskedWord = () => {
    return currentWord.split('').map(char => '_ ').join('');
  };

  // 获取提示（显示部分字母）
  const getWordHint = () => {
    const hintLength = Math.ceil(currentWord.length / 3);
    return currentWord
      .split('')
      .map((char, i) => i < hintLength ? char : '_')
      .join(' ');
  };

  // 获取当前阶段的描述
  const getPhaseText = () => {
    if (gameState === GameState.DRAWING) {
      return `${players[currentDrawer]?.name || '玩家'} 正在画画`;
    } else if (gameState === GameState.GUESSING) {
      return '猜测时间！';
    }
    return '';
  };

  // AI 玩家猜测逻辑 - 在GUESSING阶段所有AI都会猜测
  useEffect(() => {
    if (gameState !== GameState.GUESSING) {
      return;
    }

    // 获取所有需要猜测的AI玩家（排除当前玩家）
    const aiGuessers = roundPlayers
      .map(playerId => players.find(p => p.id === playerId))
      .filter(p => p && p.isBot);

    if (aiGuessers.length === 0) return;

    // 为每个AI设置猜测
    const aiTimers = aiGuessers.map(bot => {
      return setTimeout(async () => {
        // 检查这个AI是否已经猜过了
        if (aiGuessingInProgress.has(bot.id)) return;
        setAiGuessingInProgress(prev => new Set([...prev, bot.id]));

        // 使用AI服务进行猜测
        const guess = await aiGuessingService.guess(
          wordBank,
          currentWord,
          showWordHint ? getWordHint() : ''
        );

        const isCorrect = guess === currentWord;
        const message = {
          id: Date.now() + bot.id,
          player: bot,
          text: guess,
          isCorrect,
          time: new Date().toLocaleTimeString()
        };

        setChatMessages(prev => [...prev, message]);

        if (isCorrect) {
          playerGuessedCorrect(bot.id);
        }

        setAiGuessingInProgress(prev => {
          const newSet = new Set(prev);
          newSet.delete(bot.id);
          return newSet;
        });
      }, 1000 + Math.random() * 8000); // 1-9秒之间随机猜测
    });

    return () => aiTimers.forEach(timer => clearTimeout(timer));
  }, [gameState, roundPlayers, players, currentWord, showWordHint, wordBank, playerGuessedCorrect]);

  // 自动滚动聊天到底部
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // 提交猜测
  const handleGuess = (e) => {
    e.preventDefault();
    if (!guessInput.trim()) return;
    // 只有在GUESSING阶段且当前玩家是猜题者时才能猜测
    if (gameState !== GameState.GUESSING || isCurrentPlayerDrawer) return;

    const isCorrect = guessInput.trim() === currentWord;
    const message = {
      id: Date.now(),
      player: currentPlayer,
      text: guessInput.trim(),
      isCorrect,
      time: new Date().toLocaleTimeString()
    };

    setChatMessages(prev => [...prev, message]);

    if (isCorrect) {
      playerGuessedCorrect(0);
    }

    setGuessInput('');
  };

  // 根据游戏状态渲染不同界面
  const renderContent = () => {
   switch (gameState) {
      case GameState.LOBBY:
        return (
          <div className="lobby-screen">
            <h1>✨ 你画我猜 ✨</h1>
            <p>单机版 - 和 AI 玩家一起玩！</p>
            <button className="start-btn" onClick={startGame}>
              开始游戏
            </button>
            <div className="rules">
              <h3>📋 游戏规则：</h3>
              <ul>
                <li>每位玩家轮流画画和猜词（共12轮）</li>
                <li>画画时间 30 秒，猜词时间 10 秒</li>
                <li>每个AI都会进行猜测</li>
                <li>猜对得 1 分</li>
                <li>支持配置大模型API提升AI智能</li>
              </ul>
            </div>
            <div className="api-hint">
              <p>💡 如需使用大模型API，请复制 .env.example 为 .env 并配置API密钥</p>
            </div>
            <div className="author-info">
              <p>👤 作者: yukuri</p>
            </div>
          </div>
        );

      case GameState.DRAWING:
      case GameState.GUESSING:
        return (
           <div className="game-screen">
             {/* 顶部状态栏 - 居中布局 */}
             <div className="game-header">
               <div className="header-content">
                 <div className="round-info">
                   <span>回合: {round}/{maxRounds}</span>
                   <span className="timer">⏱️ {timeLeft}s</span>
                   <span className="phase-badge">{gameState === GameState.DRAWING ? '🎨 绘画中' : '🤔 猜测中'}</span>
                 </div>
                 <div className="word-info">
                   <div className="phase-text">{getPhaseText()}</div>
                   {isCurrentPlayerDrawer ? (
                     <div className="word-display-center">
                       <span>你要画: <span className="current-word">{currentWord}</span></span>
                       <span className="anime-category">📺 {currentWordCategory}</span>
                     </div>
                   ) : gameState === GameState.DRAWING ? (
                     <div className="word-display-center">
                       <span>猜词: <span className="masked-word">{renderMaskedWord()}</span></span>
                       <span className="anime-category">📺 {currentWordCategory}</span>
                       <button
                         className="hint-btn"
                         onClick={() => setShowWordHint(!showWordHint)}
                       >
                         💡 字母提示
                       </button>
                       {showWordHint && <span className="word-hint">{getWordHint()}</span>}
                     </div>
                   ) : (
                     <span className="guessing-phase-text">快速猜测！剩余 {timeLeft} 秒</span>
                   )}
                 </div>
               </div>
             </div>

            {/* 主游戏区域 */}
            <div className="game-main">
              {/* 左侧玩家列表 */}
              <div className="players-panel">
                <h3>👥 玩家</h3>
                {players.map(player => (
                  <div
                    key={player.id}
                    className={`player-card ${player.id === currentDrawer ? 'drawer' : ''} ${
                      aiGuessingInProgress.has(player.id) ? 'guessing' : ''
                    }`}
                  >
                    <div className="player-info">
                      <span className="player-name">
                        {player.name}
                        {player.id === currentDrawer && ' (画画中)'}
                        {aiGuessingInProgress.has(player.id) && ' 🤔'}
                      </span>
                      <span className="player-score">{player.score} 分</span>
                    </div>
                    {player.id === currentDrawer && <div className="drawer-indicator">🎨</div>}
                  </div>
                ))}
              </div>

              {/* 中间画布区域 */}
              <div className="canvas-area">
                {gameState === GameState.DRAWING ? (
                  <>
                    <DrawingCanvas
                      isDrawing={true}
                      isCurrentPlayer={isCurrentPlayerDrawer}
                    />
                    {/* 画完了按钮 - 仅当玩家是画者时显示 */}
                    {isCurrentPlayerDrawer && (
                      <div className="finish-drawing-btn-container">
                        <button
                          className="finish-drawing-btn"
                          onClick={startGuessingRound}
                        >
                          ✅ 画完了
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="guessing-phase-display">
                    <div className="guessing-phase-content">
                      <h2>⏱️ 猜测时间！</h2>
                      <p>所有AI正在分析画作...</p>
                      <div className="countdown">{timeLeft}</div>
                      <p className="anime-category-hint">📺 {currentWordCategory}</p>
                      <p className="current-word-hint">词语提示: {renderMaskedWord()}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* 右侧聊天区域 */}
              <div className="chat-panel">
                <div className="chat-messages">
                  {chatMessages.length === 0 && <div className="empty-chat">等待猜测...</div>}
                  {chatMessages.map(msg => (
                    <div
                      key={msg.id}
                      className={`chat-message ${msg.isCorrect ? 'correct' : ''}`}
                    >
                      <span className="msg-player">{msg.player.name}:</span>
                      <span className="msg-text">{msg.isCorrect ? `✅ ${msg.text}` : msg.text}</span>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
                {gameState === GameState.GUESSING && !isCurrentPlayerDrawer ? (
                  <form className="guess-input" onSubmit={handleGuess}>
                    <input
                      type="text"
                      value={guessInput}
                      onChange={(e) => setGuessInput(e.target.value)}
                      placeholder="快速输入猜测..."
                      maxLength={20}
                      autoFocus
                    />
                    <button type="submit">猜</button>
                  </form>
                ) : gameState === GameState.DRAWING && isCurrentPlayerDrawer ? (
                  <div className="guess-input disabled">
                    <span>你正在画画</span>
                  </div>
                ) : (
                  <div className="guess-input disabled">
                    <span>等待猜测阶段...</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case GameState.ENDED:
        const winner = [...players].sort((a, b) => b.score - a.score)[0];
        return (
          <div className="ended-screen">
            <h2>🎉 游戏结束！</h2>
            <div className="winner-announcement">
              <h3>🏆 获胜者: {winner.name}</h3>
              <p className="final-score">{winner.score} 分</p>
            </div>
            <div className="final-scores">
              <h3>📊 最终排名</h3>
              {[...players].sort((a, b) => b.score - a.score).map((player, i) => (
                <div key={player.id} className="final-player">
                  <span className="rank">{i + 1}.</span>
                  <span className="name">{player.name}</span>
                  <span className="score">{player.score} 分</span>
                </div>
              ))}
            </div>
            <div className="end-buttons">
              <button className="start-btn" onClick={startGame}>
                再玩一次
              </button>
            </div>
          </div>
        );

      default:
        return <div>Loading...</div>;
    }
  };

  return (
    <div className="app">
      {renderContent()}
    </div>
  );
}

export default App;
