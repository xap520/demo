"use client";

// components/NextLevelTrade.tsx
import React, { useState, useEffect, useCallback } from "react";
import {
  PullToRefresh,
  Popup,
  Toast,
  DatePicker,
  InfiniteScroll,
  Input,
  SpinLoading,
} from "antd-mobile";
import { getDateRange, copyToClipboard, parseTime } from "@/utils/index";
import { debounce, throttle } from "lodash";
import dayjs from "dayjs";
import styles from "./index.module.scss";
import { getMySubordinatesTradeList } from "@/services/share/index.service";
import Empty from "@/images/ucoin/share/empty.svg";

interface TradeItem {
  account: string;
  status: number;
  rate: string;
  amount: string;
  trade_method_name: string;
  order_id: string;
  order_type: number;
  proxy_level: number;
  rate_difference: number;
  created_time: number;
  trade_time: number;
  user_type_name: string;
  // 其他字段根据实际API调整
}

const NextLevelTrade: React.FC = () => {
  const [isShow, setIsShow] = useState(false);
  const [isShowStatus, setIsShowStatus] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState(0);
  const [statuSelectedMenu, setStatuSelectedMenu] = useState(0);
  const [showDatePick, setShowDatePick] = useState(false);
  const [isStartDate, setIsStartDate] = useState(true);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [startDateShow, setStartDateShow] = useState<string>("");
  const [endDateShow, setEndDateShow] = useState<string>("");
  const [account, setAccount] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMroe] = useState(false);
  const [listData, setListData] = useState<TradeItem[]>([
    // {
    //   account: "123",
    //   status: 123,
    //   rate: "123",
    //   amount: "123",
    //   trade_method_name: "123",
    //   order_id: "123",
    //   order_type: 123,
    //   proxy_level: 123,
    //   rate_difference: 123,
    //   created_time: 123,
    //   trade_time: 123,
    //   user_type_name: "123",
    // },
  ]);
  const [total, setTotal] = useState(0);
  const [visible, setVisible] = useState(false);
  const [requestParams, setRequestParams] = useState({
    page: 1,
    page_size: 10,
    account: "",
    status: 99,
    start_time: undefined as string | undefined,
    end_time: undefined as string | undefined,
  });

  const menuList = ["今日", "昨日", "本周", "上周", "本月", "上月", "自定义"];
  const statusMenu = [
    { title: "全部", value: 99 },
    { title: "已下单", value: 1 },
    { title: "已付款", value: 2 },
    { title: "申诉", value: 3 },
    // { title: "已收款", value: 4 },
    { title: "已完成", value: 5 },
    { title: "已取消", value: 6 },
  ];

  // 获取订单状态信息
  const getOrderStatus = (status: number) => {
    switch (status) {
      case 1:
        return { title: "已下单", color: "#0A0C0E" };
      case 2:
        return { title: "已付款", color: "#05A9FC" };
      case 3:
        return { title: "申诉", color: "#F63856" };
      // case 4:
      //   return { title: "已收款", color: "#04C38A" };
      case 5:
        return { title: "已完成", color: "#04C38A" };
      case 6:
        return { title: "已取消", color: "#7C8894" };
      default:
        return { title: "未知", color: "#7C8894" };
    }
  };

  // 点击外部关闭菜单
  const handleClick = () => {
    setIsShow(false);
    setIsShowStatus(false);
  };

  useEffect(() => {
    window.addEventListener("click", handleClick);
    return () => {
      window.removeEventListener("click", handleClick);
    };
  }, []);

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

  // 获取列表数据
  const onLoad = debounce(async () => {
    try {
      if (
        requestParams.page !== 1 &&
        Math.ceil(total / 10) <= requestParams.page - 1
      )
        return setHasMroe(false);
      const res: any = await getMySubordinatesTradeList(requestParams);

      if (res.code === 0) {
        if (requestParams.page === 1) {
          setListData(res.data.list);
        } else {
          setListData((prev) => [...prev, ...res.data.list]);
        }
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
      setRefreshing(false);
    } catch (error) {
      console.error("获取交易列表失败:", error);
      setHasMroe(false);
      setRefreshing(false);
    }
  }, 800);

  // 加载更多
  const loadMore = throttle(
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

  // 下拉刷新
  const onRefresh = () => {
    setRequestParams({
      ...requestParams,
      page: 1,
    });
  };

  // 复制功能
  const handleCopy = useCallback(async (text: string) => {
    try {
      await copyToClipboard(text);
      Toast.show("复制成功");
    } catch {
      Toast.show("复制失败，请手动复制");
    }
  }, []);

  // 搜索功能
  const handleSearch = () => {
    setRequestParams({
      ...requestParams,
      page: 1,
      page_size: 10,
      account: account,
    });
  };

  // 自定义日期搜索
  const handleCustomSearch = () => {
    setRequestParams({
      ...requestParams,
      page: 1,
      start_time: startDate,
      end_time: endDate,
    });
    setShowDatePick(false);
  };

  // 初始加载
  useEffect(() => {
    if (!requestParams) return;
    setHasMroe(true);
    onLoad();
  }, [requestParams]);

  // 关闭日期弹窗
  const closeDatePopup = useCallback(() => {
    setStartDate("");
    setStartDateShow("");
    setEndDate("");
    setEndDateShow("");
    setShowDatePick(false);
  }, []);

  const showDateMenu = (event: any) => {
    event.stopPropagation();
    setIsShow(!isShow);
    setIsShowStatus(false);
  };

  const showStatus = (event: any) => {
    event.stopPropagation();
    setIsShowStatus(!isShowStatus);
    setIsShow(false);
  };

  // 渲染列表项
  const renderListItem = (item: TradeItem, index: number) => {
    const statusInfo = getOrderStatus(item.status);
    return (
      <div
        key={index}
        className={`bg-white rounded-xl py-3.5 px-[18px] text-scale-xs text-[#7C8894] mt-2 `}
      >
        <div className="flex justify-between pb-1">
          <div className="flex items-center gap-2 font-normal text-scale-xs">
            <div className="text-[#18A5F1] underline pt-[1px]">
              {item.account}
            </div>
            <div
              className="h-5 w-5 bg-[#F2F3F7] rounded-[5px] flex items-center justify-center cursor-pointer"
              onClick={() => handleCopy(item.account)}
            >
              {/* 替换为实际的复制图标 */}
              <img
                className={styles.copy_style}
                src={require("@/images/ucoin/share/copy.png")}
                alt=""
              />
            </div>
          </div>
          <div className="flex items-center font-normal text-scale-xs min-w-[138px] text-end">
            <div
              style={{ color: statusInfo.color }}
              className="w-full text-end"
            >
              {statusInfo.title}
            </div>
          </div>
        </div>
        <div className="flex justify-between pb-1">
          <div className="font-normal text-scale-xs text-start">
            交易类型：
            <span className="text-[#0A0C0E]">
              {item.order_type === 1 ? "买币" : "卖币"}
            </span>
          </div>
          <div className="font-normal text-scale-xs text-start  min-w-[120px]">
            交易时费率：
            <span className="text-[#0A0C0E]">
              <span>{item.rate}%</span>
            </span>
          </div>
        </div>
        <div className="flex justify-between pb-1">
          <div className="font-normal text-scale-xs text-start">
            极差费率：
            <span className="text-[#0A0C0E]">
              <span>{item.rate_difference}%</span>
            </span>
          </div>
          <div className="font-normal text-scale-xs text-start  min-w-[120px]">
            交易金额：<span className="text-[#04C38A]">{item.amount}</span>
          </div>
        </div>
        <div className="flex justify-between pb-1">
          <div className="font-normal text-scale-xs text-start">
            交易方式：
            <span className="text-[#0A0C0E]">{item.trade_method_name}</span>
          </div>
          <div className="font-normal text-scale-xs text-start min-w-[120px] ">
            代理层级：<span>{item.proxy_level === 1 ? "直属" : "下级"}</span>
          </div>
        </div>
        <div className="pb-1 font-normal text-scale-xs text-start">
          交易对象：<span>{item.user_type_name}</span>
        </div>
        <div className="flex items-center pb-1 font-normal text-scale-xs text-start">
          <span>交易订单号：</span>
          <span>{item.order_id}</span>
          <img
            onClick={() => handleCopy(item.order_id)}
            className={`${styles.copy_style} ml-2`}
            src={require("@/images/ucoin/share/copy.png")}
            alt=""
          />
        </div>
        <div className="pb-1 font-normal text-scale-xs text-start">
          创建时间：
          <span className="text-[#0A0C0E]">
            {parseTime(item.created_time, "")}
          </span>
        </div>
        <div className="pb-1 font-normal text-scale-xs text-start">
          交易时间：
          <span className="text-[#0A0C0E]">
            {parseTime(item.trade_time, "")}
          </span>
        </div>
      </div>
    );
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
      page: 1,
      start_time: data[0],
      end_time: data[1],
    });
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

  return (
    <div
      className={`${styles.level_trade__container} flex flex-col flex-1 h-full overflow-hidden`}
    >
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

      {isShowStatus && (
        <div className="absolute top-20 left-[104px] bg-white pt-2.5 z-10 rounded-[14px] shadow-lg">
          {statusMenu.map((value, index) => (
            <div
              key={index}
              className={`text-scale-sm w-[110px] h-10 flex items-center justify-center cursor-pointer ${
                index === statuSelectedMenu
                  ? "text-[#05A9FC]"
                  : "text-[#0A0C0E]"
              }`}
              onClick={() => {
                setStatuSelectedMenu(index);
                setRequestParams({
                  ...requestParams,
                  page: 1,
                  status: statusMenu[index].value,
                });
                setIsShowStatus(false);
              }}
            >
              {value.title}
            </div>
          ))}
        </div>
      )}
      {/* 头部筛选区域 */}
      <div
        className={`flex items-center h-8 pl-4 bg-[#fff] pb-[4px] overflow-scroll ${styles.level_trade__header}`}
      >
        {/* 时间筛选 */}
        <div className="relative flex items-center justify-end gap-2 menu-container">
          {selectedMenu < menuList.length - 1 && (
            <div
              className="flex h-[24px] px-4 items-center justify-center gap-1 min-w-20 border border-[#EFF1F3] rounded-full cursor-pointer"
              onClick={showDateMenu}
            >
              <div className="text-[#0A0C0E] text-scale-xs">
                {menuList[selectedMenu]}
              </div>
              <img
                className={`h-[10px] mb-0.5 transition-transform ${isShow ? "-rotate-90" : "rotate-90"}`}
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

        {/* 状态筛选 */}
        <div className="relative flex items-center justify-end gap-2 ml-2 menu-container">
          <div
            className="flex h-[24px] px-4 items-center justify-center gap-1 min-w-20 border border-[#EFF1F3] rounded-full cursor-pointer"
            onClick={showStatus}
          >
            <div className="text-[#0A0C0E] text-scale-xs">
              状态：{statusMenu[statuSelectedMenu].title}
            </div>
            <img
              className={`h-[10px] mb-0.5 transition-transform ${isShowStatus ? "-rotate-90" : "rotate-90"}`}
              src={require("@/images/ucoin/share/right_arrow.png")}
              alt=""
            />
          </div>
        </div>

        {/* 账号搜索 */}
        <div
          className={`max-w-[100px] ml-2 text-[#7C8894] text-xs font-normal flex items-center gap-1 border border-[#EFF1F3] rounded-[23px] overflow-hidden h-6 justify-center ${styles.search_box}`}
        >
          <Input
            placeholder="账号"
            value={account}
            onChange={(val) => {
              setAccount(val);
            }}
          />
          <img
            onClick={handleSearch}
            src={require("@/images/ucoin/share/search.png")}
            className="w-2.5 h-2.5"
            alt=""
          />
        </div>
      </div>

      {/* 主要内容区域 */}
      {hasMore && !listData.length && (
        <div className="h-screen flex pt-[40%] justify-center">
          <SpinLoading color="primary" />{" "}
        </div>
      )}
      <div className="flex flex-1 flex-col bg-[#EFF1F3] px-4 overflow-y-hidden mb-[30px]">
        <PullToRefresh
          onRefresh={async () => {
            onRefresh();
          }}
        >
          {listData.length === 0 && !hasMore ? (
            <div className="flex flex-col items-center gap-[30px] text-[14px] justify-center h-[full] text-[#7C8894]">
              <img className={styles.empty_box} src={Empty} alt="" />
              <div className="">这里空空如也</div>
            </div>
          ) : null}
          {listData.map((item, index) => renderListItem(item, index))}
          {!refreshing && !!listData.length && (
            <InfiniteScroll
              infinite-scroll-distance="1"
              threshold={100}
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
                  className={`text-sm font-normal ${startDate ? "text-[#0A0C0E]" : "text-[#919499]"}`}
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
                  className={`text-sm font-normal ${endDate ? "text-[#0A0C0E]" : "text-[#919499]"}`}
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

export default NextLevelTrade;
