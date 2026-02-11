// AI猜测服务 - 支持多种大模型API

class AIGuessingService {
  constructor() {
    this.apiKey = '';
    this.apiProvider = 'simulated'; // 默认使用模拟模式
  }

  // 初始化API配置
  init(config = {}) {
    this.apiKey = config.apiKey || '';
    this.apiProvider = config.provider || 'simulated';
    this.apiUrl = config.apiUrl || '';
    this.model = config.model || '';
  }

  // 辅助方法：提取词语列表（兼容新格式对象数组和旧格式字符串数组）
  extractWords(wordList) {
    if (!wordList || wordList.length === 0) return [];
    return typeof wordList[0] === 'object' ? wordList.map(w => w.word) : wordList;
  }

  // 辅助方法：检查猜测是否在词库中
  isInWordList(guess, wordList) {
    const words = this.extractWords(wordList);
    return words.includes(guess);
  }

  // 模拟AI猜测（无API时使用）
  async simulateGuess(wordList, currentWord, difficulty = 'medium') {
    // 提取词语列表（兼容新格式对象数组和旧格式字符串数组）
    const words = this.extractWords(wordList);

    // 基于难度设置猜对概率
    const accuracyMap = {
      easy: 0.8,      // 80% 猜对
      medium: 0.5,    // 50% 猜对
      hard: 0.2       // 20% 猜对
    };
    const accuracy = accuracyMap[difficulty] || 0.5;

    // 模拟AI思考时间
    const thinkTime = 500 + Math.random() * 2000;
    await new Promise(resolve => setTimeout(resolve, thinkTime));

    // 决定是否猜对
    const shouldGuessCorrect = Math.random() < accuracy;

    if (shouldGuessCorrect) {
      return currentWord;
    }

    // 否则返回一个错误的猜测
    const wrongGuesses = words.filter(w => w !== currentWord);
    return wrongGuesses[Math.floor(Math.random() * wrongGuesses.length)];
  }

  // 使用OpenAI API进行猜测
  async guessWithOpenAI(wordList, currentWord, hint = '') {
    if (!this.apiKey || this.apiProvider !== 'openai') {
      return this.simulateGuess(wordList, currentWord, 'medium');
    }

    try {
      // 构建提示词
      const words = this.extractWords(wordList);
      const prompt = `这是一个"你画我猜"游戏。你需要猜测画的是什么。
提示信息：${hint || '无'}
请从以下词语中选择一个最可能的答案，直接返回词语即可：${words.join('、')}`;

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model || 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: '你是一个玩你画我猜游戏的玩家。只回答一个词语。' },
            { role: 'user', content: prompt }
          ],
          max_tokens: 20,
          temperature: 0.7
        })
      });

      const data = await response.json();
      const guess = data.choices[0]?.message?.content?.trim();

      // 验证猜测是否在词库中
      if (this.isInWordList(guess, wordList)) {
        return guess;
      }
      return this.simulateGuess(wordList, currentWord, 'medium');
    } catch (error) {
      console.error('OpenAI API error:', error);
      return this.simulateGuess(wordList, currentWord, 'medium');
    }
  }

  // 使用智谱AI API进行猜测
  async guessWithZhipuAI(wordList, currentWord, hint = '') {
    if (!this.apiKey || this.apiProvider !== 'zhipu') {
      return this.simulateGuess(wordList, currentWord, 'medium');
    }

    try {
      const words = this.extractWords(wordList);
      const prompt = `这是一个"你画我猜"游戏。你需要猜测画的是什么。
提示信息：${hint || '无'}
请从以下词语中选择一个最可能的答案，直接返回词语即可：${words.join('、')}`;

      // 智谱AI GLM-4 API
      const response = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model || 'glm-4-flash',
          messages: [
            { role: 'system', content: '你是一个玩你画我猜游戏的玩家。只回答一个词语。' },
            { role: 'user', content: prompt }
          ],
          max_tokens: 20,
          temperature: 0.7
        })
      });

      const data = await response.json();
      const guess = data.choices[0]?.message?.content?.trim();

      if (this.isInWordList(guess, wordList)) {
        return guess;
      }
      return this.simulateGuess(wordList, currentWord, 'medium');
    } catch (error) {
      console.error('ZhipuAI API error:', error);
      return this.simulateGuess(wordList, currentWord, 'medium');
    }
  }

  // 使用通义千问API进行猜测
  async guessWithQwen(wordList, currentWord, hint = '') {
    if (!this.apiKey || this.apiProvider !== 'qwen') {
      return this.simulateGuess(wordList, currentWord, 'medium');
    }

    try {
      const words = this.extractWords(wordList);
      const prompt = `这是一个"你画我猜"游戏。你需要猜测画的是什么。
提示信息：${hint || '无'}
请从以下词语中选择一个最可能的答案，直接返回词语即可：${words.join('、')}`;

      // 通义千问 API
      const response = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model || 'qwen-turbo',
          messages: [
            { role: 'system', content: '你是一个玩你画我猜游戏的玩家。只回答一个词语。' },
            { role: 'user', content: prompt }
          ],
          max_tokens: 20,
          temperature: 0.7
        })
      });

      const data = await response.json();
      const guess = data.choices[0]?.message?.content?.trim();

      if (this.isInWordList(guess, wordList)) {
        return guess;
      }
      return this.simulateGuess(wordList, currentWord, 'medium');
    } catch (error) {
      console.error('Qwen API error:', error);
      return this.simulateGuess(wordList, currentWord, 'medium');
    }
  }

  // 使用自定义API进行猜测
  async guessWithCustomAPI(wordList, currentWord, hint = '') {
    if (!this.apiKey || !this.apiUrl || this.apiProvider !== 'custom') {
      return this.simulateGuess(wordList, currentWord, 'medium');
    }

    try {
      const words = this.extractWords(wordList);
      const prompt = `这是一个"你画我猜"游戏。你需要猜测画的是什么。
提示信息：${hint || '无'}
请从以下词语中选择一个最可能的答案，直接返回词语即可：${words.join('、')}`;

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: this.model || 'default',
          messages: [
            { role: 'system', content: '你是一个玩你画我猜游戏的玩家。只回答一个词语。' },
            { role: 'user', content: prompt }
          ],
          max_tokens: 20,
          temperature: 0.7
        })
      });

      const data = await response.json();
      const guess = data.choices?.[0]?.message?.content?.trim() || data?.guess?.trim();

      if (guess && this.isInWordList(guess, wordList)) {
        return guess;
      }
      return this.simulateGuess(wordList, currentWord, 'medium');
    } catch (error) {
      console.error('Custom API error:', error);
      return this.simulateGuess(wordList, currentWord, 'medium');
    }
  }

  // 统一猜测接口
  async guess(wordList, currentWord, hint = '') {
    switch (this.apiProvider) {
      case 'openai':
        return await this.guessWithOpenAI(wordList, currentWord, hint);
      case 'zhipu':
        return await this.guessWithZhipuAI(wordList, currentWord, hint);
      case 'qwen':
        return await this.guessWithQwen(wordList, currentWord, hint);
      case 'custom':
        return await this.guessWithCustomAPI(wordList, currentWord, hint);
      default:
        return await this.simulateGuess(wordList, currentWord, 'medium');
    }
  }
}

// 导出单例
export const aiGuessingService = new AIGuessingService();
