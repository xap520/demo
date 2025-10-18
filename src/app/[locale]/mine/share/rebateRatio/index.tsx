'use client';

import React, { useEffect, useState } from "react";
// import { useHistory } from "react-router-dom";
import { SpinLoading, Toast } from "antd-mobile";
import { getMyRebateRatioList } from "@/services/share/index.service";
import tipsImg from "@/images/ucoin/share/tips.png";
import rebateImg from "@/images/ucoin/share/rebet.png";
import colorArrowImg from "@/images/ucoin/share/color_arrow.png";
import styles from "./index.module.scss";
import Empty from "@/images/ucoin/share/empty.svg";
import Link from "next/link";

const RebateComponent = () => {
  // const history = useHistory();
  const [userInfo, setUserInfo] = useState<any>(null);
  const [showPopover, setShowPopover] = useState(false);
  const actions = [{ text: "给下级设定返佣比例不能高于此比例。" }];
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const handleClick = () => {
    setShowPopover(false);
  };

  const showtips = (event: any) => {
    event.stopPropagation();
    setShowPopover(!showPopover);
  };

  useEffect(() => {
    getList();
    window.addEventListener("click", handleClick);
    return () => {
      window.removeEventListener("click", handleClick);
    };
  }, []);

  const getList = () => {
    try {
      getMyRebateRatioList({})
        .then((res: any) => {
          setUserInfo(res.data);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } catch {
      setIsLoading(false);
    }
  };

  const onSelect = (action: any) => Toast.show(action.text);

  return (
    <div
      className={`flex flex-col h-full bg-[#EFF1F3] px-4 ${styles.rebate_container}`}
    >
      {isLoading && (
        <div className="h-screen flex pt-[40%] justify-center">
          <SpinLoading color="primary" />{" "}
        </div>
      )}
      {!isLoading && (
        <div className="flex flex-col h-full bg-[#EFF1F3] pt-[11px] pb-6">
          <div className="bg-white mb-[40px] flex flex-col rounded-xl py-4 overflow-hidden text-scale-xs text-[#7C8894] flex-1">
            <div className="flex justify-between mt-2 pr-4 pl-[22px]">
              <div>
                代理账户：{" "}
                <span className="text-[#18A5F1]">{userInfo?.account}</span>
              </div>
            </div>
            <div className="mr-4 ml-[22px] mt-2 border-b border-[rgb(224,228,231)] pb-3 flex justify-between relative">
              <div className="flex items-center [&_img]:w-4 mt-1">
                买币返佣比例：
                <span className="text-[#FF0000]">{userInfo?.buy_rate}%</span>
                <img
                  src={tipsImg}
                  className="w-[13px] mb-0.5 ml-0.5 cursor-pointer"
                  alt=""
                  onClick={showtips}
                />
                {showPopover && (
                  <div
                    className={`absolute bg-[#fff] top-6 left-20 py-4 pl-4 pr-1.5 rounded-xl ${styles.popover}`}
                  >
                    {actions.map((action, index) => (
                      <div
                        key={index}
                        onClick={() => onSelect(action)}
                        className="popover-item"
                      >
                        {action.text}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                卖币返佣比例：{" "}
                <span className="text-[#FF0000]">{userInfo?.sell_rate}%</span>
              </div>
            </div>
            <div className="pr-4 pl-[22px] flex items-center justify-between mt-3">
              <div className="flex items-center justify-start w-full gap-x-1.5 [&_img]:w-4">
                <img
                  src={rebateImg}
                  className="w-[13px] h-[13px] mb-0.5"
                  alt=""
                />
                <div className="text-[#7C8894] text-scale-sm font-medium flex items-end">
                  <div className="text-[#000] h-[18px]">下级返佣比例 </div>
                </div>
              </div>
            </div>
            <div
              className={`pr-4 pl-[22px] flex-1 [&_img]:w-2  ${styles.scroll_container_box}`}
            >
              {!userInfo?.direct_list ? (
                <div className="flex flex-col items-center gap-[30px] text-[14px] justify-center h-[full] text-[#7C8894]">
                  <img className={styles.empty_box} src={Empty} alt="" />
                  <div className="">这里空空如也</div>
                </div>
              ) : null}
              {userInfo?.direct_list && (
                <div className={`${styles.scroll_container}`}>
                  {userInfo?.direct_list?.map((item: any, index: number) => (
                    <div key={index} className="pb-2">
                      <div className="flex justify-between mt-4">
                        <div>
                          账号：{" "}
                          <span className="text-[#000]">{item.account}</span>
                        </div>
                      </div>
                      <div className="flex justify-between mt-2">
                        <div>
                          买币佣金费率：{" "}
                          <span className="text-[#000]">{item.buy_rate}%</span>
                        </div>
                        <div>
                          卖币佣金费率：{" "}
                          <span className="text-[#000]">{item.sell_rate}%</span>
                        </div>
                      </div>
                      <div className="flex justify-between mt-2">
                        <Link
                          href={`/updateRate?type=${1}&user_id=${item.user_id}&rate=${item.buy_rate}`}
                          className="text-[#18A5F1] underline flex items-center cursor-pointer"
                        >
                          买币佣金费率
                          <img
                            src={colorArrowImg}
                            className="w-[9px] rotate-90 h-[5px] mb-0.5 ml-0.5"
                            alt=""
                          />
                        </Link>
                        <Link
                          href={`/updateRate?type=${2}&user_id=${item.user_id}&rate=${item.sell_rate}`}
                          className="text-[#18A5F1] underline flex items-center cursor-pointer"
                        >
                          卖币佣金费率
                          <img
                            src={colorArrowImg}
                            className="w-[9px] rotate-90 h-[5px] mb-0.5 ml-0.5"
                            alt=""
                          />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RebateComponent;
