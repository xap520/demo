import axios from 'axios';

const pendingMap = new Map(); // 请求key map

// 生成唯一请求标识
const generateRequestKey = (config: any) => {
  const { method, url, data } = config;
  return [method, url, JSON.stringify(data)].join('&');
};

// 移除重复请求
const removePendingRequest = (config: any) => {
  const requestKey = generateRequestKey(config);
  if (pendingMap.has(requestKey)) {
    // if (typeof window !== 'undefined') {
    const controller = pendingMap.get(requestKey);
    controller.abort('重复请求已取消');
    pendingMap.delete(requestKey);
  }
};

// 创建Axios实例
const instance = axios.create();

// 请求拦截器
instance.interceptors.request.use((config: any) => {
  // 开启取消重复请求功能（通过config.cancelDuplicate控制）
  const requestKey = generateRequestKey(config);

  if (config.cancelDuplicate) {
    removePendingRequest(config);

    const controller = new AbortController();
    config.signal = controller.signal;
    pendingMap.set(generateRequestKey(config), controller);
  }
  config.requestKey = requestKey;
  return config;
});

// 响应拦截器
instance.interceptors.response.use(
  (response) => {
    const { config } = response;
    const key = generateRequestKey(config);
    pendingMap.delete(key);
    return response;
  },
  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    return Promise.reject(error);
  }
);

export default instance;
