'use client';

import React, { useEffect, useState } from "react";
// import QrCodeDownload from "../qrCodeDownload";
import { getMemberRebetInfo } from "@/services/share/index.service";
import { copyToClipboard } from "@/utils/index";
import { observer } from "mobx-react-lite";
import { Toast, SpinLoading } from "antd-mobile";
import styles from "./index.module.scss";
import Countdown from "../countDown/index";
import Copy from "@/images/ucoin/share/copy.png";
import AddFriend from "@/images/ucoin/share/add_friend.png";
// import Share from "@/images/ucoin/share/share.png";
// import Wechat from "@/images/ucoin/share/wechat.png";
// import Circle from "@/images/ucoin/share/circle.png";
// import QQ from "@/images/ucoin/share/qq.png";
// import Facebook from "@/images/ucoin/share/facebook.png";
// import Telegram from "@/images/ucoin/share/telegram.png";
// import Whatsapp from "@/images/ucoin/share/whatsapp.png";
// import Line from "@/images/ucoin/share/line.png";
import Rebet from "@/images/ucoin/share/rebet.png";
import RightArrow from "@/images/ucoin/share/right_arrow.png";

const Home = ({ memberInfo, onCallParent }: any) => {
  // const childRef = useRef<any>(null);
  const [rebetInfo, setRebetInfo] = useState<any>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // const downLoadCode = () => {
  //   if (childRef.current) {
  //     childRef.current.saveQRCode();
  //   }
  // };

  const copy = (text: string) => {
    copyToClipboard(text)
      .then(() => {
        Toast.show({ content: "复制成功" });
      })
      .catch(() => {
        Toast.show({ content: "复制失败，请手动复制" });
      });
  };

  const time = () => {
    const now = new Date();
    const midnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0,
      0,
      0,
      0
    );
    return Math.floor((midnight.getTime() - now.getTime()) / 1000);
  };

  const getInfo = () => {
    try {
      getMemberRebetInfo({})
        .then((res: any) => {
          setRebetInfo(res.data);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } catch {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getInfo();
  }, []);

  const toMycommission = () => {
    onCallParent();
  };

  return (
    <div className={`${styles.home_container} h-full overflow-hidden`}>
      {isLoading && (
        <div className="h-screen flex pt-[40%] justify-center">
          <SpinLoading color="primary" />{" "}
        </div>
      )}
      {!isLoading && (
        <div
          className={`flex flex-col h-full overflow-hidden bg-[#EFF1F3] px-4 pt-[11px]`}
        >
          <div className="bg-[#fff] rounded-xl py-[15px] pr-[16px] pl-[22px] text-xs text-[#7C8894]">
            <div className="w-full text-start">
              代理账号：
              <span className="text-[#000]">{memberInfo?.account}</span>
            </div>
            <div className="flex justify-between w-full mt-2">
              <div>
                结算日期：
                <span className="text-[#18A5F1]">
                  {memberInfo?.settlement_date}
                </span>
              </div>
              <div>
                代理类型：
                <span className="text-[#18A5F1]">
                  {memberInfo?.proxy_type_name}
                </span>
              </div>
            </div>
          </div>
          <div className="bg-[#fff] rounded-xl pt-2 pb-[26px] pr-4 pl-[22px] text-xs mt-2 overflow-hidden">
            <div>
              <div className="flex items-center justify-start w-full gap-x-1.5">
                <img src={AddFriend} alt="" width={13} height={13} />
                <span className="text-[#000] text-sm font-medium">
                  邀请好友
                </span>
              </div>
              <div className="pb-3 mt-2">
                <div className="w-full bg-[#F2F3F7] flex justify-between px-2.5 py-1 rounded">
                  <div>我的邀请码</div>
                  <div
                    className="flex items-center gap-2"
                    onClick={() => copy(memberInfo?.invite_code)}
                  >
                    <span className="text-[#000] text-xs font-normal">
                      {memberInfo?.invite_code}
                    </span>
                    <img src={Copy} width={12} height={12} alt="" />
                  </div>
                </div>
              </div>
              {/* <div border-t border-[rgb(211,215,218)]  className="pt-[13px] flex items-end overflow-x-hidden">
                <div>
                  <div className="h-[72px] w-[72px] flex items-center justify-center border border-[#34C2FF] rounded">
                    <QrCodeDownload
                      ref={childRef}
                      downloadUrl={memberInfo?.invite_code || ""}
                      size={68}
                    />
                  </div>
                  <div
                    onClick={downLoadCode}
                    className={`${styles.bg_style} mt-0.5 pt-0.5 flex justify-center items-center w-[72px] h-5 text-[#fff] rounded-[5px] text-xs font-normal`}
                  >
                    保存二维码
                  </div>
                </div>
                <div className="flex flex-col items-start flex-1 pl-4 max-w-[74%]">
                  <div className="text-[#7C8894] text-[10px] font-normal mb-[5px]">
                    邀请链接：
                  </div>
                  <div className="flex items-center w-full gap-2 mb-3">
                    <div
                      className={`${styles.link_box} flex-1 max-w-[88%] flex flex-wrap justify-start font-normal border-[#F2F3F7] bg-[#F2F3F7] pt-1 pb-1.5 px-1.5 text-[#000] text-[10px] rounded-[5px]`}
                    >
                      {memberInfo?.invite_url}/{memberInfo?.invite_code}
                    </div>
                    <div
                      onClick={() =>
                        copy(
                          `${memberInfo?.invite_url}/${memberInfo?.invite_code}`
                        )
                      }
                      className="!h-6 !w-6 bg-[#F2F3F7] rounded-[5px] flex items-center justify-center"
                    >
                      <img src={Copy} width={12} height={12} alt="" />
                    </div>
                  </div>
                 
                  <div className="flex items-center justify-start w-full overflow-x-hidden">
                    <img src={Share} width={28} height={28} alt="" />
                    <div
                      className={`${styles.scroll_container} flex items-center gap-2.5 overflow-x-scroll  flex-1 pl-2.5`}
                    >
                      <img src={Wechat} width={28} height={28} alt="" />
                      <img src={Circle} width={28} height={28} alt="" />
                      <img src={QQ} width={28} height={28} alt="" />
                      <img src={Facebook} width={28} height={28} alt="" />
                      <img src={Telegram} width={28} height={28} alt="" />
                      <img src={Whatsapp} width={28} height={28} alt="" />
                      <img src={Line} width={28} height={28} alt="" />
                    </div>
                  </div>
                </div>
              </div> */}
            </div>
          </div>
          <div className="bg-[#fff] rounded-xl py-4 pr-4 pl-[22px] text-xs text-[#7C8894] mt-2">
            <div className="mt-2 border-b border-[rgb(211,215,218)] pb-3 flex justify-between">
              <div>
                累计获得：{" "}
                <span className="text-[#18A5F1]">
                  {rebetInfo?.total_commission}
                </span>
              </div>
              <div>
                累计邀请人数：{" "}
                <span className="text-[#000]">{rebetInfo?.total_count}</span>
              </div>
            </div>
            <div
              onClick={() => toMycommission()}
              className="flex items-center justify-between mt-3"
            >
              <div className="flex items-center justify-start w-full gap-x-1.5">
                <img
                  src={Rebet}
                  className="mb-0.5"
                  width={13}
                  height={13}
                  alt=""
                />
                <div className="text-[#7C8894] text-sm font-normal flex items-end">
                  <div className="text-[#000] h-[18px]">我的佣金 </div>
                  <div className="text-[10px] flex items-center h-[18px] pt-0.5">
                    （距离下次结算0天 &nbsp; <Countdown totalSeconds={time()} />{" "}
                    ）
                  </div>
                </div>
              </div>
              <img
                src={RightArrow}
                className="mb-0.5 h-2"
                alt=""
              />
            </div>
            <div className="flex justify-between mt-4">
              <div>
                昨日直属交易总额：{" "}
                <span className="text-[#000]">
                  {rebetInfo?.yesterday_trade_commission}
                </span>
              </div>
              <div>
                昨日佣金：{" "}
                <span className="text-[#000]">
                  {rebetInfo?.yesterday_commission}
                </span>
              </div>
            </div>
            <div className="flex justify-between mt-4">
              <div>
                昨日直属佣金：{" "}
                <span className="text-[#000]">
                  {rebetInfo?.yesterday_direct_commission}
                </span>
              </div>
              <div>
                昨日其他佣金：{" "}
                <span className="text-[#000]">
                  {rebetInfo?.yesterday_next_commission}
                </span>
              </div>
            </div>
            <div className="flex justify-between mt-2">
              <div>
                已结算：{" "}
                <span className="text-[#000]">{rebetInfo?.settled}</span>
              </div>
              <div>
                未结算：{" "}
                <span className="text-[#18A5F1]">{rebetInfo?.unsettled}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default observer(Home);
