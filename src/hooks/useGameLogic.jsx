import { useState, useCallback, useRef } from 'react';

// 游戏状态枚举
export const GameState = {
  LOBBY: 'lobby',           // 大厅
  WAITING: 'waiting',       // 等待开始
  DRAWING: 'drawing',       // 绘画中
  GUESSING: 'guessing',     // 猜测中
  ENDED: 'ended'            // 游戏结束
};

// 自定义 Hook: 游戏逻辑
export function useGameLogic(wordList) {
  const [gameState, setGameState] = useState(GameState.LOBBY);
  const [currentWord, setCurrentWord] = useState('');
  const [currentWordCategory, setCurrentWordCategory] = useState(''); // 添加分类状态
  const [currentDrawer, setCurrentDrawer] = useState(null);
  const [timeLeft, setTimeLeft] = useState(30); // 默认画画时间30秒
  const [round, setRound] = useState(1);
  const [maxRounds] = useState(12); // 4个玩家 * 每人3回合
  const [players, setPlayers] = useState([]);
  const [guessedWords, setGuessedWords] = useState([]); // 存储已猜过的词的word字符串
  const [roundPlayers, setRoundPlayers] = useState([]); // 当前回合的玩家（排除画者）

  const timerRef = useRef(null);

  // 初始化玩家
  const initializePlayers = useCallback(() => {
    const botPlayers = [
      { id: 1, name: '小明', score: 0, isBot: true },
      { id: 2, name: '小红', score: 0, isBot: true },
      { id: 3, name: '小华', score: 0, isBot: true },
    ];
    setPlayers([
      { id: 0, name: '你', score: 0, isBot: false, isCurrentPlayer: true },
      ...botPlayers,
    ]);
  }, []);

  // 随机选择一个词
  const getRandomWord = useCallback(() => {
    // 新格式：对象数组 {word: "xxx", category: "xxx"}
    if (wordList.length > 0 && typeof wordList[0] === 'object') {
      const availableWords = wordList.filter(w => !guessedWords.includes(w.word));
      if (availableWords.length === 0) {
        setGuessedWords([]); // 重置已猜过的词
        const randomWord = wordList[Math.floor(Math.random() * wordList.length)];
        return { word: randomWord.word, category: randomWord.category };
      }
      const randomWord = availableWords[Math.floor(Math.random() * availableWords.length)];
      return { word: randomWord.word, category: randomWord.category };
    } else {
      // 旧格式兼容：字符串数组
      const availableWords = wordList.filter(w => !guessedWords.includes(w));
      if (availableWords.length === 0) {
        setGuessedWords([]); // 重置已猜过的词
        const word = wordList[Math.floor(Math.random() * wordList.length)];
        return { word, category: '其他' };
      }
      const word = availableWords[Math.floor(Math.random() * availableWords.length)];
      return { word, category: '其他' };
    }
  }, [wordList, guessedWords]);

  // 启动倒计时
  const startTimer = useCallback((duration, onTimeUp, onTick) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setTimeLeft(duration);

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        const newTime = prev - 1;
        if (onTick) onTick(newTime);
        if (newTime <= 0) {
          clearInterval(timerRef.current);
          if (onTimeUp) onTimeUp();
          return 0;
        }
        return newTime;
      });
    }, 1000);
  }, []);

  // 开始游戏
  const startGame = useCallback(() => {
    // 使用setTimeout确保状态更新顺序
    setTimeout(() => {
      // 重置状态
      setRound(1);
      setGuessedWords([]);
      // 初始化玩家
      initializePlayers();
      // 开始第一轮
      setTimeout(() => {
        startDrawingRound();
      }, 100);
    }, 50);
  }, [initializePlayers]);

  // 开始绘画回合
  const startDrawingRound = useCallback(() => {
    // 防御性检查
    if (!wordList || wordList.length === 0) {
      console.error('词库为空');
      return;
    }

    // 设置游戏状态为绘画
    setGameState(GameState.DRAWING);

    // 确定画者
    const drawerIndex = (round - 1) % 4; // 0-3对应4个玩家
    setCurrentDrawer(drawerIndex);

    // 确定猜题者（除了画者）
    const guessers = [0, 1, 2, 3].filter(id => id !== drawerIndex);
    setRoundPlayers(guessers);

    // 选择词语 - 现在返回对象 {word, category}
    try {
      const wordObj = getRandomWord();
      if (wordObj && wordObj.word) {
        setCurrentWord(wordObj.word);
        setCurrentWordCategory(wordObj.category || '其他');
        setGuessedWords(prev => [...prev, wordObj.word]);
      } else {
        console.error('无法获取词语', wordObj);
        setCurrentWord('未知词语');
        setCurrentWordCategory('其他');
      }
    } catch (error) {
      console.error('获取词语失败:', error);
      setCurrentWord('未知词语');
      setCurrentWordCategory('其他');
    }

    // 开始倒计时（30秒画画时间）
    startTimer(30, () => {
      startGuessingRound();
    });
  }, [round, getRandomWord, startTimer]);

  // 开始猜测回合
  const startGuessingRound = useCallback(() => {
    setGameState(GameState.GUESSING);

    // 开始倒计时（10秒猜测时间）
    startTimer(10, () => {
      // 猜测时间结束，进入下一个回合
      endRound();
    });
  }, [startTimer]);

  // 结束回合
  const endRound = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    if (round >= maxRounds) {
      // 内联调用 endGame，不作为依赖
      setGameState(GameState.ENDED);
    } else {
      setRound(prevRound => {
        const nextRound = prevRound + 1;
        if (nextRound > maxRounds) {
          // 调用时机的 endGame，不作为依赖
          setGameState(GameState.ENDED);
        } else {
          setGameState(GameState.DRAWING);
          // 使用setTimeout确保round状态更新后再调用startDrawingRound
          setTimeout(() => {
            startDrawingRound();
          }, 0);
        }
        return nextRound;
      });
    }
  }, [maxRounds, startDrawingRound]);

  // 结束游戏
  const endGame = useCallback(() => {
    setGameState(GameState.ENDED);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  }, []);

  // 更新玩家分数
  const updatePlayerScore = useCallback((playerId, points) => {
    setPlayers(prev => prev.map(p =>
      p.id === playerId ? { ...p, score: p.score + points } : p
    ));
  }, []);

  // 玩家猜对（猜者得1分）
  const playerGuessedCorrect = useCallback((playerId) => {
    updatePlayerScore(playerId, 1);
    // 猜对后立即结束当前回合，进入下一轮
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    endRound();
  }, [updatePlayerScore, endRound]);

  // 清理定时器
  const cleanup = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  }, []);

  return {
    gameState,
    currentWord,
    currentWordCategory,
    currentDrawer,
    players,
    roundPlayers,
    timeLeft,
    round,
    maxRounds,
    setGameState,
    startGame,
    endGame,
    playerGuessedCorrect,
    updatePlayerScore,
    cleanup,
    startGuessingRound,
    startDrawingRound
  };
}
