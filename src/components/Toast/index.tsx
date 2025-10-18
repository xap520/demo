import React from 'react';
import { createRoot } from 'react-dom/client';
// components
import ToastModal, { ToastEnum } from './modal';

interface Props {
  type: ToastEnum; // 提示类型
  message?: string; // 提示信息
  time?: number; // 延迟时间
}

// 定时器
let timer: string | number | NodeJS.Timeout | null | undefined = null;
// toast id
const _toast_id = 'toast';

// 清楚定时器
const clearTimer = () => {
  if (!timer) {
    return;
  }
  clearTimeout(timer);
  timer = null;
};

const renderModal = ({
  time = 1.5, // 默认时间设置为3s
  message, //
  type //
}: Props) => {
  const toastEle = document.createElement('div') as HTMLElement;
  toastEle.setAttribute('id', _toast_id);

  // 先移除
  hide();
  document.body.appendChild(toastEle);
  createRoot(toastEle).render(
    <ToastModal
      message={message}
      type={type} //
    />
  );
  // loading默认不关闭
  if (type === ToastEnum.loading) {
    return;
  }
  // 清除定时器
  timer = setTimeout(hide, time * 1000 + 300); // 弥补动画淡入的300ms
};

// loading
const loading = () => {
  renderModal({
    type: ToastEnum.loading
  });
};

// 消息类提示
const info = (message?: string, time?: number) => {
  renderModal({
    message,
    time,
    type: ToastEnum.info
  });
};

// 成功提示
const success = (message?: string, time?: number) => {
  renderModal({
    message,
    time,
    type: ToastEnum.success
  });
};

// 失败提示
const error = (message?: string, time?: number) => {
  renderModal({
    message,
    time,
    type: ToastEnum.error
  });
};
// 失败提示
const warn = (message?: string, time?: number) => {
  renderModal({
    message,
    time,
    type: ToastEnum.warning
  });
};
// 移除
const hide = () => {
  clearTimer();
  const toastEle = document.getElementById(_toast_id) as HTMLElement;
  if (toastEle) {
    document.body.removeChild(toastEle);
  }
};

const Toast = {
  loading,
  info,
  success,
  error,
  warn,
  hide
};

export default Toast;
