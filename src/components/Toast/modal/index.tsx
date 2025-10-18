import React from "react";
// components
import Loading from "./loading";
// utils
// styles
import styles from "./index.module.scss";

/* eslint-disable no-unused-vars */

export enum ToastEnum {
  info = 0, // 默认信息
  success = 1, // 成功
  error = 2, // 失败
  warning = 3, // 警告
  loading = 4, // 加载中
}

interface ToastModalProps {
  message?: string; // 消息
  type: number; // 提示类型   0:纯文本，1:成功，2:失败 3:警告
}

const Index = ({
  message = "",
  type, //
}: ToastModalProps) => {
  // 渲染内容
  const renderContent = () => {
    // 如果为loading
    if (type == ToastEnum.loading) {
      return <Loading />;
    }
    return (
      <div
        className={`${styles.contentView} ${type ? styles.iconView : styles.infoView}`}
      >
        {type ? <div className={styles[`icon_${type}`]} /> : null}
        <p className={styles.toastText}>{message}</p>
      </div>
    );
  };
  const needHeight = [0, 4];
  return (
    <div
      className={`${styles.toastView} ${type == ToastEnum.loading ? styles.loadingWrap : ""} ${needHeight.includes(type) ? styles.needHeight : ""}`}
    >
      {renderContent()}
    </div>
  );
};

export default Index;
