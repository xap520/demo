"use client";

import React, { useCallback, useEffect, useState } from "react";
import { debounce, throttle } from "lodash";
import {
  DatePicker,
  InfiniteScroll,
  Popup,
  PullToRefresh,
  SpinLoading,
} from "antd-mobile";
import { getMyCommissionList } from "@/services/share/index.service";
import Countdown from "../countDown/index";
import { getDateRange, parseTime } from "@/utils/index";
import Empty from "@/images/ucoin/share/empty.svg";
// import RightArrow from "@/images/ucoin/share/right_arrow.png";
import dayjs from "dayjs";
import styles from "./index.module.scss";

const CommissionComponent = () => {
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
  const [listData, setListData] = useState<any>([]);
  const [hasMore, setHasMroe] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [commissionInfo, setCommissionInfo] = useState<any>(null);
  const [total, setTotal] = useState(0);
  const [requestParams, setRequestParams] = useState<any>({
    page: 1,
    page_size: 10,
    start_time: getDateRange(0)[0],
    end_time: getDateRange(0)[1],
  });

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

  const handleClick = () => {
    setIsShow(false);
  };

  const onLoad = debounce(async () => {
    try {
      console.log("requestParams=====", requestParams);
      if (
        requestParams.page !== 1 &&
        Math.ceil(total / 10) <= requestParams.page - 1
      )
        return setHasMroe(false);
      const res: any = await getMyCommissionList(requestParams);
      if (res.code === 0) {
        setRefreshing(false);
        setListData((prev: any) => [...prev, ...res.data.list]);
        setHasMroe(res.data.list && res.data.list.length > 0);
        setCommissionInfo(res.data);
        console.log("res.data.t=====>", res.data.t);

        setTotal(res.data.t);
        const scrollEl = document.getElementsByClassName("adm-pull-to-refresh");
        scrollEl[0].addEventListener("scroll", () => {
          const { clientHeight, scrollTop, scrollHeight } = scrollEl[0];
          if (clientHeight + scrollTop === scrollHeight) {
            loadMore(); // 手动触发加载
          }
        });
      }
      setHasMroe(false);
    } catch {
      setHasMroe(false);
    }
  }, 500);

  const onRefreshData = async () => {
    setHasMroe(false);
    setRefreshing(true);
    setListData([]);
    setRequestParams({
      ...requestParams,
      page: 1,
      page_size: 10,
    });
  };

  useEffect(() => {
    if (!requestParams) return;
    setHasMroe(true);
    onLoad();
  }, [requestParams]);

  useEffect(() => {
    window.addEventListener("click", handleClick);
    return () => {
      window.removeEventListener("click", handleClick);
    };
  }, []);

  const loadMoreThrottled = throttle(
    () => {
      setHasMroe(true);
      setRequestParams({
        ...requestParams,
        page: (requestParams.page += 1),
      });
    },
    100,
    {
      leading: true, // 首次触发立即执行
      trailing: false, // 不执行间隔结束后的最后一次调用
    }
  );

  // todo
  const loadMore = async () => {
    loadMoreThrottled();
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
    setListData([]);
    const data = getDateRange(index);
    setRequestParams({
      ...requestParams,
      page: 1,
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
    setListData([]);
    setRequestParams({
      ...requestParams,
      start_time: startDate,
      end_time: endDate,
    });
    setShowDatePick(false);
  };

  const showDateMenu = (event: any) => {
    event.stopPropagation();
    setIsShow(!isShow);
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
    <div
      className={`${styles.commission_container} flex flex-col flex-1 h-full overflow-hidden`}
    >
      {isShow && (
        <div className="absolute top-[84px] right-[20px] bg-white pt-2.5 z-10 rounded-[14px] shadow-lg">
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
      <div className="flex items-center h-8 bg-[#fff] w-full px-[16px]">
        <div
          className={`flex items-center justify-between w-full pl-4 pr-[19px] overflow-auto ${styles.commission__header}`}
        >
          <div className="flex items-center justify-start gap-x-1.5">
            <div className="text-[#7C88994] text-sm font-medium flex items-end">
              <div className="h-[18px]">
                结算周期：{" "}
                <span className="text-[#18A5F1] font-semibold">
                  {commissionInfo?.settlement_date}
                </span>
              </div>
              <div className="flex items-end h-[18px] leading-[16px]">
                <div className="text-[10px]">（距离下次结算0天 &nbsp;</div>
                <Countdown className="text-[10px]" totalSeconds={time()} />
                <span className="text-[10px]">）</span>
              </div>
            </div>
          </div>
          <div className="relative flex items-center justify-end gap-2">
            <div className="relative flex items-center justify-start gap-2 menu-container">
              {selectedMenu < menuList.length - 1 && (
                <div
                  className="flex h-[24px] px-4 items-center justify-center gap-1 min-w-20 border border-[#EFF1F3] rounded-full cursor-pointer"
                  onClick={showDateMenu}
                >
                  <div className="text-[#0A0C0E] text-xs">
                    {menuList[selectedMenu]}
                  </div>
                  <img
                    className={` ${styles.arrow_style} transition-transform ${isShow ? "-rotate-90" : "rotate-90"}`}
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
        </div>
      </div>
      {hasMore && !listData.length && (
        <div className="h-screen flex pt-[40%] justify-center">
          <SpinLoading color="primary" />{" "}
        </div>
      )}
      <div className="flex flex-1 flex-col bg-[#EFF1F3] overflow-hidden px-[16px] mb-[60px]">
        <PullToRefresh onRefresh={async () => await onRefreshData()}>
          {listData.length === 0 && !hasMore ? (
            <div className="flex flex-col items-center gap-[30px] text-[14px] justify-center h-[full] text-[#7C8894]">
              <img className={styles.empty_box} src={Empty} alt="" />
              <div className="">这里空空如也</div>
            </div>
          ) : null}
          {listData.map((item: any, index: number) => (
            <div
              key={index}
              className="bg-white rounded-xl py-3.5 px-[18px] text-xs text-[#7C8894] mt-2"
            >
              <div className="pb-2.5 flex justify-between">
                <div className="text-xs font-normal ">
                  佣金日期：
                  <span className="text-[#000]">
                    {parseTime(item?.calculation_day, "{y}-{m}-{d}")}
                  </span>
                </div>
                <div className="text-xs font-normal">
                  结算日：
                  <span className="text-[#000]">
                    {parseTime(item?.date, "{y}-{m}-{d}")}
                  </span>
                </div>
              </div>
              <div className="pb-2.5 flex justify-between">
                <div className="text-xs font-normal">
                  本期佣金：
                  <span className="text-[#05A9FC]">{item?.total_self}</span>
                </div>
                <div className="text-xs font-normal">
                  直属佣金：
                  <span className="text-[#000]">{item?.total_direct}</span>
                </div>
              </div>
              <div className="flex justify-between">
                <div className="text-xs font-normal">
                  其他佣金：
                  <span className="text-[#000]">{item?.total_next}</span>
                </div>
              </div>
            </div>
          ))}
          {!refreshing && !!listData.length && (
            <InfiniteScroll
              infinite-scroll-distance="1"
              threshold={30}
              loadMore={async () => {}}
              hasMore={hasMore}
            ></InfiniteScroll>
          )}
        </PullToRefresh>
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

export default CommissionComponent;
