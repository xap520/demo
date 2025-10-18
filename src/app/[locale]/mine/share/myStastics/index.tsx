"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  getMyDirectlyInfo,
  getMyAllInfo,
  getMyAllIncome,
} from "@/services/share/index.service";
import { getDateRange, parseTime } from "@/utils/index";
import { SpinLoading, Popup, DatePicker } from "antd-mobile";
import dayjs from "dayjs";
import styles from "./index.module.scss";

const MyComponent = () => {
  const menuList = [
    "今日",
    "昨日",
    "本周",
    "上周",
    "本月",
    "上月",
    "全部",
    "自定义",
  ];
  const [selectedMenu, setSelectedMenu] = useState(0);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [startDateShow, setStartDateShow] = useState<string>("");
  const [endDateShow, setEndDateShow] = useState<string>("");
  const [showDatePick, setShowDatePick] = useState(false);
  const [isShow, setIsShow] = useState(false);
  const [isStartDate, setIsStartDate] = useState(true);
  const [visible, setVisible] = useState(false);
  const [directData, setDirectData] = useState<any>(null);
  const [allData, setAllData] = useState<any>(null);
  const [allIncome, setAllIncome] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [requestParams, setRequestParams] = useState({
    start_time: getDateRange(0)[0],
    end_time: getDateRange(0)[1],
  });

  useEffect(() => {
    getInfo();
  }, [requestParams]);

  const getInfo = async () => {
    setIsLoading(true);

    try {
      const [directRes, allRes, incomeRes]: any = await Promise.all([
        getMyDirectlyInfo(requestParams),
        getMyAllInfo(requestParams),
        getMyAllIncome(requestParams),
      ]);
      setDirectData(directRes.data);
      setAllData(allRes.data);
      setAllIncome(incomeRes.data);
      setIsLoading(false);
    } catch (error) {
      console.log("error====", error);
      setIsLoading(false);
    }
  };

  const showDateMenu = (event: any) => {
    event.stopPropagation();
    setIsShow(!isShow);
  };

  // 日期筛选
  const dateTypechange = (index: number) => {
    setIsShow(false);
    setSelectedMenu(index);
    if (index === menuList.length - 1) {
      setVisible(true);
      setIsStartDate(true);
      return;
    }
    const data = getDateRange(index);
    setRequestParams({
      ...requestParams,
      start_time: data[0],
      end_time: data[1],
    });
  };

  const exchangeDate = (start: string, end: string) => {
    if (start && end) {
      // 将字符串转换为Date对象
      const start_date = new Date(start);
      const end_date = new Date(end);

      // 比较日期并赋值
      let sta;
      let eda;
      if (start_date < end_date) {
        sta = parseTime(start_date, "{y}-{m}-{d}");
        eda = parseTime(end_date, "{y}-{m}-{d}");
      } else {
        sta = parseTime(end_date, "{y}-{m}-{d}");
        eda = parseTime(start_date, "{y}-{m}-{d}");
      }
      setStartDate(`${sta} 00:00:00`);
      setStartDateShow(sta || "");
      setEndDate(`${eda} 23:59:59`);
      setEndDateShow(eda || "");
      return;
    }
    setStartDate(start);
    setStartDateShow(start);
    setEndDate(end);
    setEndDateShow(end);
  };

  // 选择时间
  const handeSelectDate = (val: any) => {
    const date = `${parseTime(val, "{y}-{m}-{d}")} ${isStartDate ? "00:00:00" : "23:59:59"}`;
    setShowDatePick(true);
    if (isStartDate) {
      exchangeDate(date, endDate);
      return;
    }
    exchangeDate(startDate, date);
  };

  // 自定义日期搜索
  const handleCustomSearch = () => {
    setRequestParams({
      ...requestParams,
      start_time: startDate,
      end_time: endDate,
    });
    setShowDatePick(false);
  };

  // 关闭日期弹窗
  const closeDatePopup = useCallback(() => {
    setStartDate("");
    setStartDateShow("");
    setEndDate("");
    setEndDateShow("");
    setShowDatePick(false);
  }, []);

  return (
    <div className={`flex flex-col flex-1 h-full  ${styles.statics_container}`}>
      <div className="h-8 bg-[#fff] pl-4">
        {isShow && (
          <div className="absolute top-20 left-4 bg-white pt-2.5 z-10 rounded-[14px] shadow-lg">
            {menuList.map((value, index) => (
              <div
                key={index}
                className={`text-scale-sm w-[80px] h-10 flex items-center justify-center cursor-pointer ${
                  index === selectedMenu ? "text-[#05A9FC]" : "text-[#0A0C0E]"
                }`}
                onClick={() => dateTypechange(index)}
              >
                {value}
              </div>
            ))}
          </div>
        )}
        <div className="relative flex items-center justify-start menu-container">
          {selectedMenu < menuList.length - 1 && (
            <div
              className="flex h-[24px] px-4 items-center justify-center gap-1 min-w-20 border border-[#EFF1F3] rounded-full cursor-pointer"
              onClick={showDateMenu}
            >
              <div className="text-[#0A0C0E] text-xs">
                {menuList[selectedMenu]}
              </div>
              <img
                className={` mb-0.5 ${styles.arrow_style} transition-transform ${isShow ? "-rotate-90" : "rotate-90"}`}
                src={require("@/images/ucoin/share/right_arrow.png")}
                alt=""
              />
            </div>
          )}
          {selectedMenu === menuList.length - 1 && (
            <div
              className="flex h-[24px] px-4 items-center justify-center gap-1 min-w-20 border border-[#EFF1F3] rounded-full cursor-pointer"
              onClick={showDateMenu}
            >
              {startDateShow && endDateShow ? (
                <span>
                  {" "}
                  {startDateShow}-{endDateShow}
                </span>
              ) : (
                <span>自定义</span>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col bg-[#EFF1F3] overflow-hidden">
        {isLoading && (
          <div className="h-screen flex pt-[40%] justify-center">
            <SpinLoading color="primary" />{" "}
          </div>
        )}
        {!isLoading && (
          <div
            className={`flex h-full flex-col bg-[#EFF1F3] px-4 overflow-y-auto pb-4 mt-2 overflow-auto ${styles.scroll_container}`}
          >
            <div className="bg-white rounded-xl py-3 px-4 text-scale-xs text-[#7C8894] mt-2">
              <div className="border-b border-[rgb(211,215,218)] pb-2.5 flex justify-between">
                <div className="text-[#000] font-medium text-scale-sm">
                  直属数据
                </div>
              </div>
              <div className="grid grid-cols-3 gap-[9px] pt-3">
                <DataCard
                  label="新增直属"
                  value={directData?.add_direct_sub_count}
                />
                <DataCard label="买币人数" value={directData?.buy_coin_count} />
                <DataCard
                  label="买币次数"
                  value={directData?.buy_coin_number}
                />
                <DataCard
                  label="卖币人数"
                  value={directData?.sell_coin_count}
                />
                <DataCard
                  label="卖币次数"
                  value={directData?.sell_coin_number}
                />
                <DataCard
                  label="买币金额"
                  value={directData?.buy_coin_amount}
                />
                <DataCard
                  label="卖币金额"
                  value={directData?.sell_coin_amount}
                />
              </div>
            </div>
            <div className="bg-white rounded-xl py-3 px-4 text-scale-xs text-[#7C8894] mt-2">
              <div className="border-b border-[rgb(211,215,218)] pb-2.5 flex justify-between">
                <div className="text-[#000] font-medium text-scale-sm">
                  全部数据（含其他下级）
                </div>
              </div>
              <div className="grid grid-cols-3 gap-[9px] pt-3">
                <DataCard label="总人数" value={allData?.total_count} />
                <DataCard label="直属人数" value={allData?.direct_sub_count} />
                <DataCard label="其他人数" value={allData?.other_count} />
                <DataCard
                  label="累计下级买币"
                  value={allData?.total_next_buy_coin_amount}
                  color={"#05A9FC"}
                />
                <DataCard
                  label="累计下级卖币"
                  value={allData?.total_next_sell_coin_amount}
                  color={"#05A9FC"}
                />
                <DataCard
                  label="累计下级有效交易"
                  value={allData?.total_next_coin_amount}
                  color={"#05A9FC"}
                />
                <DataCard
                  label="累计直属买币"
                  value={allData?.total_direct_sub_buy_coin_amount}
                />
                <DataCard
                  label="累计直属卖币"
                  value={allData?.total_direct_sub_sell_coin_amount}
                />
                <DataCard
                  label="累计直属有效交易"
                  value={allData?.total_direct_sub_coin_amount}
                />
              </div>
            </div>
            <div className="bg-white rounded-xl py-3 px-4 text-scale-xs text-[#7C8894] mt-2 mb-[60px]">
              <div className="border-b border-[rgb(211,215,218)] pb-2.5 flex justify-between">
                <div className="text-[#000] font-medium text-scale-sm">
                  我的全部收益
                </div>
              </div>
              <div className="grid grid-cols-3 gap-[9px] pt-3">
                <DataCard
                  label="直属佣金"
                  color={"#05A9FC"}
                  value={allIncome?.direct_sub_commission}
                />
                <DataCard
                  label="其他佣金"
                  color={"#05A9FC"}
                  value={allIncome?.other_commission}
                />
                <DataCard
                  label="总佣金"
                  color={"#05A9FC"}
                  value={allIncome?.total_commission}
                />
              </div>
            </div>
          </div>
        )}
      </div>
      {/* 自定义时间选择弹窗 */}
      <Popup
        visible={showDatePick}
        onClose={closeDatePopup}
        position="bottom"
        bodyStyle={{ borderTopLeftRadius: "8px", borderTopRightRadius: "8px" }}
      >
        <div className="mb-6">
          <div className="relative flex items-center justify-center w-full">
            <div className="pt-3 font-semibold text-scale-base">选择时间</div>
            <img
              className="w-[11px] h-[11px] absolute top-[15px] right-6 cursor-pointer"
              onClick={closeDatePopup}
              src={require("@/images/ucoin/share/close_btn.png")}
              alt=""
            />
          </div>

          <div className="w-full text-start text-[#919499] text-scale-xs p-4">
            最长可查找最近180天的交易
          </div>

          <div className="px-4 border-gray-200">
            <div className="flex items-center justify-between py-4">
              <div
                className={`flex-1 text-center bg-[#F4F6FA] rounded-[14px] w-[148px] h-12 flex items-center justify-center cursor-pointer ${
                  isStartDate ? "border border-[#05A9FC]" : ""
                }`}
                onClick={() => {
                  setIsStartDate(true);
                  setVisible(true);
                  setShowDatePick(false);
                }}
              >
                <div
                  className={`text-sm font-medium ${startDate ? "text-[#0A0C0E]" : "text-[#919499]"}`}
                >
                  {startDate || "请选择"}
                </div>
              </div>

              <div className="mx-2 text-[#0A0C0E] text-scale-sm">至</div>

              <div
                className={`flex-1 text-center bg-[#F4F6FA] rounded-[14px] w-[148px] h-12 flex items-center justify-center cursor-pointer ${
                  !isStartDate ? "border border-[#05A9FC]" : ""
                }`}
                onClick={() => {
                  setIsStartDate(false);
                  setVisible(true);
                  setShowDatePick(false);
                }}
              >
                <div
                  className={`text-sm font-medium ${endDate ? "text-[#0A0C0E]" : "text-[#919499]"}`}
                >
                  {endDate || "请选择"}
                </div>
              </div>
            </div>
          </div>
          <div className="w-full px-4 mt-6">
            <div
              className="rounded-full w-full flex justify-center items-center bg-[#05A9FC] text-white text-sm font-[500] h-[44px] cursor-pointer"
              onClick={handleCustomSearch}
            >
              确认
            </div>
          </div>
        </div>
      </Popup>
      <DatePicker
        precision="day"
        min={dayjs().subtract(180, "day").toDate()}
        max={new Date()}
        visible={visible}
        title={isStartDate ? "开始日期" : "结束日期"}
        onClose={() => {
          setVisible(false);
          setShowDatePick(true);
        }}
        onConfirm={(val: any) => {
          handeSelectDate(val);
        }}
        renderLabel={(type, data) => {
          if (type === "year") return `${data}年`;
          if (type === "month") return `${data}月`;
          if (type === "day") return `${data}日`;
          return data;
        }}
      >
        {() => (
          <div className="px-4 mt-4">
            <div className="p-2 text-center bg-blue-50 rounded-xl">
              {isStartDate ? "选择开始日期" : "选择结束日期"}
            </div>
          </div>
        )}
      </DatePicker>
    </div>
  );
};

const DataCard = ({ label, value, color }: any) => (
  <div className="flex flex-col items-center justify-center rounded-[10px] h-16 text-white bg-[#EFF1F3] gap-2">
    <div className="text-[#7C8894] font-normal text-[11px] text-center">
      {label}
    </div>
    <div
      className={`font-normal ${color ? `text-[${color}]` : "text-[#0A0C0E]"}`}
    >
      {value}
    </div>
  </div>
);

export default MyComponent;
