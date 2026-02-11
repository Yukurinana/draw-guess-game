import { aiGuessingService } from '../services/aiGuessingService';

// 配置管理器
export const configManager = {
  // 获取环境变量
  getEnv: (key, defaultValue = '') => {
    return import.meta.env[key] || defaultValue;
  },

  // 初始化AI服务配置
  initAIService: () => {
    // 延迟初始化，确保模块都加载完成
    try {
      const provider = configManager.getEnv('VITE_AI_PROVIDER', 'simulated');

      let config = {
        provider,
        apiKey: '',
        model: ''
      };

      if (provider !== 'simulated') {
        switch (provider) {
          case 'openai':
            config = {
              provider: 'openai',
              apiKey: configManager.getEnv('VITE_OPENAI_API_KEY', ''),
              model: configManager.getEnv('VITE_OPENAI_MODEL', 'gpt-3.5-turbo')
            };
            break;

          case 'zhipu':
            config = {
              provider: 'zhipu',
              apiKey: configManager.getEnv('VITE_ZHIPU_API_KEY', ''),
              model: configManager.getEnv('VITE_ZHIPU_MODEL', 'glm-4-flash')
            };
            break;

          case 'qwen':
            config = {
              provider: 'qwen',
              apiKey: configManager.getEnv('VITE_QWEN_API_KEY', ''),
              model: configManager.getEnv('VITE_QWEN_MODEL', 'qwen-turbo')
            };
            break;

          case 'custom':
            config = {
              provider: 'custom',
              apiKey: configManager.getEnv('VITE_CUSTOM_API_KEY', ''),
              apiUrl: configManager.getEnv('VITE_CUSTOM_API_URL', ''),
              model: configManager.getEnv('VITE_CUSTOM_MODEL', 'default')
            };
            break;
        }

        aiGuessingService.init(config);
        console.log(`AI服务初始化完成，使用: ${provider}`);
      }
    } catch (error) {
      console.error('AI服务初始化失败:', error);
    }
  }
};

export default configManager;
