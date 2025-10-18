"use client";

import React, { useRef, useState } from "react";

type ChatSDK = any;

export default function IMTestPage() {
  const [sdkAppId, setSdkAppId] = useState<string>("");
  const [userId, setUserId] = useState<string>("");
  const [userSig, setUserSig] = useState<string>("");
  const [peerId, setPeerId] = useState<string>("");
  const [ready, setReady] = useState(false);
  const [logged, setLogged] = useState(false);
  const [text, setText] = useState("hello from h5");
  const [status, setStatus] = useState("未初始化");
  const [logs, setLogs] = useState<string[]>([]);

  const chatRef = useRef<ChatSDK | null>(null);
  const TCRef = useRef<any>(null);

  const log = (msg: string) =>
    setLogs((l) => [
      `${new Date().toLocaleTimeString()} | ${msg}`,
      ...l,
    ].slice(0, 500));

  const init = async () => {
    try {
      if (!sdkAppId) {
        log("请输入 SDKAppID");
        return;
      }
      // 动态引入，避免 SSR 和减少首屏体积
      const TencentCloudChat = (await import("@tencentcloud/chat")).default;
      TCRef.current = TencentCloudChat;
      const chat = TencentCloudChat.create({ SDKAppID: Number(sdkAppId) });
      chat.setLogLevel(0);

      chat.on(TencentCloudChat.EVENT.SDK_READY, () => {
        setReady(true);
        log("SDK_READY");
      });
      chat.on(TencentCloudChat.EVENT.SDK_NOT_READY, () => {
        setReady(false);
        log("SDK_NOT_READY");
      });
      chat.on(TencentCloudChat.EVENT.MESSAGE_RECEIVED, (evt: any) => {
        log(`MESSAGE_RECEIVED: ${evt?.data?.length ?? 0}`);
      });

      chatRef.current = chat;
      setStatus("已初始化");
      log("初始化完成");
    } catch (e: any) {
      log(`初始化失败: ${e?.message ?? String(e)}`);
    }
  };

  const login = async () => {
    try {
      if (!chatRef.current) {
        log("请先初始化");
        return;
      }
      if (!userId || !userSig) {
        log("请输入 userID 和 userSig");
        return;
      }
      await chatRef.current.login({ userID: userId, userSig });
      setLogged(true);
      setStatus("已登录");
      log("登录成功");
    } catch (e: any) {
      log(`登录失败: ${e?.message ?? String(e)}`);
    }
  };

  // 直接尝试获取会话列表（用于连通性验证，可在未登录时查看错误码）
  const fetchConversations = async () => {
    try {
      if (!chatRef.current) return log("未初始化");
      const api: any = (chatRef.current as any).getConversationList;
      if (typeof api !== "function") {
        log("SDK 不支持 getConversationList 接口");
        return;
      }
      // 不传参调用（部分版本支持传分页参数），仅用于连通性验证
      const res = await api();
      log(`会话列表成功：${JSON.stringify(res)?.slice(0, 300)}...`);
    } catch (e: any) {
      log(`会话列表失败：${e?.message ?? String(e)}`);
    }
  };

  const logout = async () => {
    try {
      if (!chatRef.current) return;
      await chatRef.current.logout();
      setLogged(false);
      setReady(false);
      setStatus("已登出");
      log("登出成功");
    } catch (e: any) {
      log(`登出失败: ${e?.message ?? String(e)}`);
    }
  };

  const sendC2C = async () => {
    try {
      if (!chatRef.current || !TCRef.current) return log("未初始化");
      if (!logged || !ready) return log("未登录或 SDK 未就绪");
      if (!peerId) return log("请输入目标 userID");

      const msg = chatRef.current.createTextMessage({
        to: peerId,
        conversationType: TCRef.current.TYPES.CONV_C2C,
        payload: { text },
      });
      const res = await chatRef.current.sendMessage(msg);
      log(`发送成功: ${res?.data?.message?.ID ?? "(无ID)"}`);
    } catch (e: any) {
      log(`发送失败: ${e?.message ?? String(e)}`);
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <h3>IM 测试页（腾讯云 Chat SDK / npm 引入）</h3>
      <div style={{ display: "grid", gap: 8, maxWidth: 560 }}>
        <label>
          SDKAppID
          <input value={sdkAppId} onChange={(e) => setSdkAppId(e.target.value)} placeholder="例如 20023283" style={{ width: "100%" }} />
        </label>
        <label>
          userID
          <input value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="你的用户ID" style={{ width: "100%" }} />
        </label>
        <label>
          userSig
          <input value={userSig} onChange={(e) => setUserSig(e.target.value)} placeholder="服务端计算返回的签名" style={{ width: "100%" }} />
        </label>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={init}>初始化</button>
          <button onClick={login} disabled={logged}>登录</button>
          <button onClick={logout} disabled={!logged}>登出</button>
          <button onClick={fetchConversations}>获取会话列表</button>
        </div>

        <hr />

        <label>
          目标 userID (C2C)
          <input value={peerId} onChange={(e) => setPeerId(e.target.value)} placeholder="对端 userID" style={{ width: "100%" }} />
        </label>
        <label>
          文本消息
          <input value={text} onChange={(e) => setText(e.target.value)} style={{ width: "100%" }} />
        </label>
        <button onClick={sendC2C} disabled={!logged || !ready}>发送单聊消息</button>
      </div>

      <div style={{ marginTop: 12 }}>当前状态：{status}（ready: {String(ready)} / login: {String(logged)}）</div>

      <div style={{ marginTop: 12 }}>
        <strong>事件/日志</strong>
        <div style={{ marginTop: 8, background: "#111", color: "#0f0", minHeight: 180, maxHeight: 320, overflow: "auto", padding: 8, borderRadius: 6 }}>
          {logs.map((l, i) => (
            <div key={i}>{l}</div>
          ))}
        </div>
      </div>
    </div>
  );
}


