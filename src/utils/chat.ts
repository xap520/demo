/**
 * 聊天相关工具函数
 */

/**
 * 聊天页专用时间格式化
 * - 今天：HH:mm
 * - 昨天：昨天 HH:mm
 * - 今年内更早：MM-DD HH:mm
 * - 跨年：YYYY-MM-DD HH:mm
 */
export const formatChatTime = (dateStr: string | number | Date): string => {
  const date = new Date(dateStr);
  const now = new Date();
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const hh = date.getHours().toString().padStart(2, "0");
  const mm = date.getMinutes().toString().padStart(2, "0");
  const today =
    now.getDate() === d &&
    now.getMonth() === date.getMonth() &&
    now.getFullYear() === y;
  const yesterday = new Date(now.getTime() - 86400000);
  const isYesterday =
    yesterday.getDate() === d &&
    yesterday.getMonth() === date.getMonth() &&
    yesterday.getFullYear() === y;
  if (today) return `${hh}:${mm}`;
  if (isYesterday) return `昨天 ${hh}:${mm}`;
  if (y === now.getFullYear())
    return `${m.toString().padStart(2, "0")}-${d.toString().padStart(2, "0")} ${hh}:${mm}`;
  return `${y}-${m.toString().padStart(2, "0")}-${d.toString().padStart(2, "0")} ${hh}:${mm}`;
};

/**
 * 会话列表页专用时间格式化
 * - 今天：HH:mm
 * - 昨天：昨天
 * - 今年内更早：MM-DD
 * - 跨年：YYYY-MM-DD
 */
export const formatConversationTime = (
  dateStr: string | number | Date
): string => {
  const date = new Date(dateStr);
  const now = new Date();
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const hh = date.getHours().toString().padStart(2, "0");
  const mm = date.getMinutes().toString().padStart(2, "0");
  const today =
    now.getDate() === d &&
    now.getMonth() === date.getMonth() &&
    now.getFullYear() === y;
  const yesterday = new Date(now.getTime() - 86400000);
  const isYesterday =
    yesterday.getDate() === d &&
    yesterday.getMonth() === date.getMonth() &&
    yesterday.getFullYear() === y;
  if (today) return `${hh}:${mm}`;
  if (isYesterday) return `昨天`;
  if (y === now.getFullYear())
    return `${m.toString().padStart(2, "0")}-${d.toString().padStart(2, "0")}`;
  return `${y}-${m.toString().padStart(2, "0")}-${d.toString().padStart(2, "0")}`;
};

/**
 * 处理IM SDK时间戳
 * IM SDK返回的是秒级时间戳，需要转换为毫秒级
 */
export const processIMTimestamp = (time: number | undefined): number => {
  if (!time) return Date.now();
  
  // 如果时间戳小于1000000000000（1万亿），说明是秒级时间戳，需要转换为毫秒
  // 1000000000000 毫秒 = 2001年9月9日
  // 这样可以更准确地区分秒级和毫秒级时间戳
  if (time < 1000000000000) {
    return time * 1000;
  } else {
    return time;
  }
};

/**
 * 从IM消息中提取文本内容
 * 支持多种消息格式：payload.text, elements[].content.text, text
 */
export const extractMessageContent = (msg: any): string => {
  // 尝试多种方式获取消息内容
  if (msg.payload && msg.payload.text) {
    return msg.payload.text;
  } else if (msg.elements && msg.elements.length > 0) {
    const textElement = msg.elements.find((elem: any) => elem.type === 'TIMTextElem');
    if (textElement && textElement.content && textElement.content.text) {
      return textElement.content.text;
    }
  } else if (msg.text) {
    return msg.text;
  }
  
  return '';
};

/**
 * 检查消息是否属于当前对话
 */
export const isCurrentConversationMessage = (
  msg: any, 
  currentUserId: string, 
  // myUserId: string
): boolean => {
  return msg.conversationID === `C2C${currentUserId}` || 
         msg.from === currentUserId || 
         msg.to === currentUserId;
};

/**
 * 消息类型定义
 */
export interface MessageItem {
  id: string;
  type: 'text' | 'image' | 'video';
  content: string;
  isFromMe: boolean;
  timestamp: number;
  avatar: string;
  nickname: string;
  senderId?: string; // 群聊中发送者的用户ID
}

/**
 * 将IM SDK消息转换为聊天页面消息格式
 */
export const convertIMMessageToChatMessage = (
  msg: any,
  isFromMe: boolean,
  avatar: string,
  nickname: string,
  senderId?: string
): MessageItem => {
  const content = extractMessageContent(msg);
  const timestamp = processIMTimestamp(msg.time);
  
  return {
    id: msg.ID || Date.now().toString(),
    type: 'text',
    content: content,
    isFromMe: isFromMe,
    timestamp: timestamp,
    avatar: isFromMe ? '' : avatar,
    nickname: isFromMe ? '我' : nickname,
    senderId: senderId || msg.from
  };
};
