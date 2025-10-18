"use client";

import React, { useState } from "react";
import { postOpenAccount } from "@/services/share/index.service";
import { detectDevice } from "@/utils/index";
import { CenterPopup, Toast } from "antd-mobile";
import { copyToClipboard } from "@/utils/index";
import styles from "./index.module.scss";
import { encryptPassword } from "@/utils/crypto";
import SuccessTips from "@/images/ucoin/share/success_tips.png";

const YourComponent = () => {
  const [formData, setFormData] = useState({
    account: "",
    password: "",
    confirm_password: "",
  });
  const [showFirstPassword, setShowFirstPassword] = useState(false);
  const [showLastPassword, setShowLastPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showAcoountTips, setShowAcoountTips] = useState(false);
  const [showPasswordTips, setShowPasswordTips] = useState(false);
  const [showConfirmPasswordTips, setShowConfirmPasswordTips] = useState(false);
  const [showTipModal, setShowTipModal] = useState(false);
  // 账号校验
  const handleBlurAccount = (e: any) => {
    const value = e.target.value.trim();
    if (!value) {
      setShowAcoountTips(true);
      return;
    }

    if (!/[a-zA-Z]/.test(value) && /[0-9]/.test(value)) {
      setShowAcoountTips(true);
      return;
    }
    setShowAcoountTips(false);
  };
  // 密码校验
  const handleBlurPassword = (e: any) => {
    const value = e.target.value.trim();
    if (!value) {
      setShowPasswordTips(true);
      return;
    }

    if (
      !(value.length >= 5 && value.length <= 16 && /^[a-zA-Z0-9]+$/.test(value))
    ) {
      setShowPasswordTips(true);
      return;
    }
    setShowPasswordTips(false);
  };
  // 二次确认密码
  const handleBlurConfirmPassword = (e: any) => {
    const value = e.target.value.trim();
    if (!value) {
      setShowConfirmPasswordTips(true);
      return;
    }

    if (value !== formData.password) {
      setShowConfirmPasswordTips(true);
      return;
    }
    setShowConfirmPasswordTips(false);
  };

  // 提交按钮
  const onSubmit = async (event: any) => {
    if (showAcoountTips || showPasswordTips || showConfirmPasswordTips) return;
    event.preventDefault();
    const values = { ...formData, plat: detectDevice() };
    setLoading(true);
    try {
      values.password = encryptPassword(values.password);
      values.confirm_password = encryptPassword(values.confirm_password);
      const res: any = await postOpenAccount(values);
      if (res.code === 0) {
        Toast.show({ content: "开户成功" });
        setShowTipModal(true);
      } else {
        Toast.show({ content: res.message });
      }
      setLoading(false);
    } catch {
      setLoading(false);
    }
  };
  const copyAccount = () => {
    const text = `账号：${formData.account} 密码：${formData.password}`;
    copyToClipboard(text)
      .then(() => {
        Toast.show({ content: "复制成功" });
        setShowTipModal(false);
        setFormData({ account: "", password: "", confirm_password: "" });
      })
      .catch(() => {
        Toast.show({ content: "复制失败，请手动复制" });
      });
  };

  return (
    <div
      className={`flex h-full flex-1 flex-col items-center bg-[#EFF1F3] ${styles.add_account_container}`}
    >
      <div className="w-full h-full max-w-md py-6 rounded-lg">
        <form onSubmit={onSubmit} className="relative h-full space-y-4">
          {/* 账号 */}
          <div className="relative flex items-center w-full gap-2 px-4 space-y-2">
            <div className="flex relative flex-1 justify-between items-center bg-white rounded-[14px] gap-2.5 pl-4 pr-5 h-[50px]">
              <div className="text-[#FF3D54] h-[50px] flex items-center justify-center pt-3 text-xl">
                *
              </div>
              <img
                src={require("@/images/ucoin/share/account.png")}
                className="w-5 h-5"
                alt=""
              />
              <input
                type="text"
                value={formData.account}
                onChange={(e) =>
                  setFormData({ ...formData, account: e.target.value })
                }
                onBlur={handleBlurAccount}
                placeholder="请输入账号"
                className="w-full"
              />
              <div className="w-5"></div>
            </div>

            {showAcoountTips && (
              <div className="absolute top-14 left-10 text-[#FF3D54]">
                请输入5-16位字母和数字的组合
              </div>
            )}
          </div>
          {/* 密码 */}
          <div className="relative flex items-center w-full gap-2 px-4 space-y-3">
            <div className="flex flex-1 justify-between items-center mt-3 bg-white rounded-[14px] gap-2.5 pl-4 pr-5 h-[50px]">
              <div className="text-[#FF3D54] h-[50px] flex items-center justify-center pt-3 text-xl">
                *
              </div>
              <img
                src={require("@/images/ucoin/share/password.png")}
                className="w-6 h-5"
                alt=""
              />
              <input
                type={showFirstPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                onBlur={handleBlurPassword}
                placeholder="5~16位数字和字母"
                className="w-full"
              />
              <div className="w-5">
                <img
                  onClick={() => setShowFirstPassword(!showFirstPassword)}
                  src={
                    showFirstPassword
                      ? require("@/images/ucoin/share/open_eyes.png")
                      : require("@/images/ucoin/share/close_eyes.png")
                  }
                  className={showFirstPassword ? "" : styles.close_eyes}
                  alt=""
                />
              </div>
            </div>
            {showPasswordTips && (
              <div className="absolute top-14 left-10 text-[#FF3D54]">
                密码必须是5~16位数字和字母
              </div>
            )}
          </div>
          {/* 密码确认 */}
          <div className="relative flex items-center w-full gap-2 px-4 space-y-2">
            <div className="flex flex-1 justify-between items-center mt-3 bg-white rounded-[14px] gap-2.5 pl-4 pr-5 h-[50px]">
              <div className="text-[#FF3D54] h-[50px] flex items-center justify-center pt-3 text-xl">
                *
              </div>
              <img
                src={require("@/images/ucoin/share/password.png")}
                className="w-6 h-5"
                alt=""
              />
              <input
                type={showLastPassword ? "text" : "password"}
                value={formData.confirm_password}
                onChange={(e) =>
                  setFormData({ ...formData, confirm_password: e.target.value })
                }
                onBlur={handleBlurConfirmPassword}
                placeholder="请再次输入密码"
                className="w-full"
              />
              <div className="w-5">
                <img
                  onClick={() => setShowLastPassword(!showLastPassword)}
                  src={
                    showLastPassword
                      ? require("@/images/ucoin/share/open_eyes.png")
                      : require("@/images/ucoin/share/close_eyes.png")
                  }
                  className={showLastPassword ? "" : styles.close_eyes}
                  alt=""
                />
              </div>
            </div>
            {showConfirmPasswordTips && (
              <div className="absolute top-14 left-10 text-[#FF3D54]">
                两次密码不一致
              </div>
            )}
          </div>

          <div className="absolute w-screen z-[999] bottom-6 h-[70px] pt-3.5 px-4 ml-0 overflow-hidden bg-white rounded-t-[16px]">
            <button
              type="submit"
              className={`px-4 w-full h-[44px] py-2 font-medium text-white bg-[#05A9FC] rounded-[100px] shadow-sm hover:bg-[#05A9FC] ${loading ? "loading" : ""}`}
              disabled={loading}
            >
              提交开户
            </button>
          </div>
        </form>
      </div>
      <CenterPopup
        visible={showTipModal}
        onMaskClick={() => {
          setShowTipModal(false);
        }}
      >
        <div className="pl-5 pr-3 py-4 w-[320px]">
          <div className="flex items-center gap-1 pr-3.5 ">
            <img src={SuccessTips} alt="" />
            <div className="text-[18px] text-[#0A0C0E] font-[600]">
              开户成功
            </div>
          </div>
          <div className="bg-[#F4F6FA] rounded-[14px] p-4 mt-4">
            <div className="text-[#0A0C0E] text-sm flex items-center mb-2">
              <span className="text-[#7C8894]">会员账号：</span>
              {formData.account}
            </div>
            <div className="text-[#0A0C0E] text-sm flex items-center">
              <span className="text-[#7C8894]">会员密码：</span>
              {formData.password}
            </div>
          </div>
          <div className="text-[#7C8894] text-[13px] font-normal mt-4">
            请记住或妥善保存，离开此页面将无法再次找回。
          </div>
          <div
            onClick={copyAccount}
            className="text-[#FFFFFF] text-sm mt-6 bg-[#05A9FC] rounded-[10px] w-[100%] h-[44px] flex items-center justify-center"
          >
            复制并关闭
          </div>
        </div>
      </CenterPopup>
    </div>
  );
};

export default YourComponent;
