"use client";

// components/NextLevelInfo.tsx
import React, { useState, useEffect, useCallback } from "react";
import {
  PullToRefresh,
  Popup,
  Toast,
  Input,
  InfiniteScroll,
  SpinLoading,
} from "antd-mobile";
import { debounce, throttle } from "lodash";
import { copyToClipboard, parseTime } from "@/utils/index";
import styles from "./index.module.scss";
import {
  getMySubordinatesList,
  getMySubordinatesMemberInfo,
  getMySubordinateDirectlyInfo,
  getTotalData,
} from "@/services/share/index.service";
import Copy from "@/images/ucoin/share/copy.png";
import RightArrow from "@/images/ucoin/share/right_arrow.png";
import Search from "@/images/ucoin/share/search.png";
import CloseBtn from "@/images/ucoin/share/close_btn.png";
import ColorArrow from "@/images/ucoin/share/color_arrow.png";
import Empty from "@/images/ucoin/share/empty.svg";

interface MemberInfo {
  account: string;
  account_status: number;
  login_time: string;
  direct_sub_count: number;
  buy_coin_amount: string;
  sell_coin_amount: string;
  user_id: string;
  today_buy_amount?: string;
  today_sell_amount?: string;
  yesterday_buy_amount?: string;
  yesterday_sell_amount?: string;
  total_buy_amount?: string;
  register_time?: string;
  total_sell_amount?: string;
}

interface NextLevelInfoProps {
  active: number;
}

const NextLevelInfo: React.FC<NextLevelInfoProps> = () => {
  const [isShow, setIsShow] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState(0);
  const [showDetail, setShowDetail] = useState(false);
  const [showNextLevel, setShowNextLevel] = useState(false);
  const [showBottom, setShowBottom] = useState(true);
  const [showBottomInfo, setShowBottomInfo] = useState(false);
  const [hasMore, setHasMroe] = useState(false);
  const [account, setAccount] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [listData, setListData] = useState<MemberInfo[]>([]);
  const [memberDetail, setMemberDetail] = useState<MemberInfo | null>(null);
  const [nextLevelInfo, setNextLevelInfo] = useState<MemberInfo[]>([]);
  const [lastLevelInfo, setLastLevelInfo] = useState<any>(null);
  const [bottomData, setBottomData] = useState<any>(null);
  const [total, setTotal] = useState(0);
  const [requestParams, setRequestParams] = useState<any>({
    page: 1,
    page_size: 10,
    order_type: 1,
    account: "",
  });

  const menuList = [
    { title: "登录日期排序", value: 1 },
    { title: "下级人数排序", value: 2 },
    { title: "买币金额数量", value: 3 },
    { title: "卖币金额数量", value: 4 },
  ];

  useEffect(() => {
    getBottomData();
    window.addEventListener("click", handleClick);
    return () => {
      window.removeEventListener("click", handleClick);
    };
  }, []);

  // 初始加载
  useEffect(() => {
    if (!requestParams) return;
    setHasMroe(true);
    onLoad();
  }, [requestParams]);

  // 点击外部关闭菜单
  const handleClick = () => {
    setIsShow(false);
  };

  // 获取底部弹窗信息
  const getBottomData = () => {
    getTotalData({}).then((res: any) => {
      if (res.code === 0) {
        setBottomData(res.data);
      }
    });
  };

  // 获取列表数据
  const onLoad = debounce(async () => {
    try {
      console.log("requestParams=====", requestParams);
      if (
        requestParams.page !== 1 &&
        Math.ceil(total / 10) <= requestParams.page - 1
      )
        return setHasMroe(false);
      const res: any = await getMySubordinatesList(requestParams);
      if (res.code === 0) {
        if (requestParams.page === 1) {
          setListData(res.data.list);
        } else {
          setListData((prev) => [...prev, ...res.data.list]);
          setHasMroe(res.data.list && res.data.list.length > 0);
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
      setRefreshing(false);
      setHasMroe(false);
    } catch {
      setRefreshing(false);
      setHasMroe(false);
    }
  }, 500);

  // 下拉刷新
  const onRefresh = () => {
    setRequestParams({
      ...requestParams,
      page: 1,
      page_size: 10,
    });
  };

  // 显示会员详情
  const handleShowDetail = useCallback(async (row: MemberInfo) => {
    const params = { user_id: row.user_id };
    try {
      const res: any = await getMySubordinatesMemberInfo(params);
      if (res.code === 0) {
        setMemberDetail({ ...row, ...res.data });
        setShowDetail(true);
      }
    } catch (error) {
      console.error("获取会员详情失败:", error);
    }
  }, []);

  // 显示会员下级
  const handleShowNextLevel = useCallback(async (row: MemberInfo) => {
    if (Number(row.direct_sub_count) === 0) return;
    const params = {
      user_id: row.user_id,
      page: 1,
      page_size: 10,
    };
    try {
      setMemberDetail(row);
      const res: any = await getMySubordinateDirectlyInfo(params);
      if (res.code === 0) {
        setNextLevelInfo(res.data.list);
        setShowNextLevel(true);
      }
    } catch (error) {
      console.error("获取下级信息失败:", error);
    }
  }, []);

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

  const showMenus = (event: any) => {
    event.stopPropagation();
    setIsShow(!isShow);
  };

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

  // 渲染列表项
  const renderListItem = (item: MemberInfo, index: number) => (
    <div
      key={index}
      className="bg-[#fff] rounded-xl py-3.5 px-[18px] text-xs text-[#7C8894] mt-2"
    >
      <div className="pb-2.5 flex justify-between">
        <div className="flex items-center gap-2 text-sm font-normal">
          <div
            className="text-[#18A5F1] underline pt-[1px] cursor-pointer"
            onClick={() => handleShowDetail(item)}
          >
            {item?.account}
          </div>
          <div
            className="h-5 w-5 bg-[#F2F3F7] rounded-[5px] flex items-center justify-center cursor-pointer"
            onClick={() => handleCopy(item?.account)}
          >
            {/* 替换为实际的复制图标 */}
            <img className={`${styles.copy_style} `} src={Copy} alt="" />
          </div>
        </div>
        <div
          className="flex items-center font-normal text-sm min-w-[138px] text-start cursor-pointer"
          onClick={() => handleShowNextLevel(item)}
        >
          <div>他的下级：</div>
          <div className="text-[#18A5F1] underline">
            {item?.direct_sub_count}
          </div>
        </div>
      </div>
      <div className="pb-2.5 flex justify-between">
        <div className="text-sm font-normal">
          买币金额：
          <span className="text-[#0A0C0E]">{item?.buy_coin_amount}</span>
        </div>
        <div className="min-w-[138px] text-start font-normal text-sm">
          卖币金额：
          <span className="text-[#0A0C0E]">{item?.sell_coin_amount}</span>
        </div>
      </div>
      <div className="flex justify-between">
        <div className="font-normal text-sm text-[#7C8894]">
          状态：
          <span
            className={
              item?.account_status === 1 ? "text-[#04C38A]" : "text-[#FF3D54]"
            }
          >
            {item?.account_status === 1 ? "正常" : "冻结"}
          </span>
        </div>
        <div className="min-w-[138px] text-start font-normal text-sm text-[#7C8894]">
          登录日期：
          <span className="text-[#0A0C0E]">
            {parseTime(item?.login_time, "{y}-{m}-{d}")}
          </span>
        </div>
      </div>
    </div>
  );

  // 下级信息
  const renderNextListItem = (item: MemberInfo, index: number) => (
    <div
      key={index}
      className="bg-[#EFF1F3] rounded-xl py-3.5 mx-[18px] px-4  text-scale-xs text-[#7C8894] mt-2"
    >
      <div className="pb-2.5 flex justify-between">
        <div className="flex items-center gap-2 font-normal text-scale-sm">
          <div
            className="text-[#18A5F1] underline pt-[1px]"
            onClick={() => handleShowDetail(item)}
          >
            {item?.account}
          </div>
          <div
            onClick={() => handleCopy(item?.account)}
            className="h-5 w-5 bg-[#F2F3F7] rounded-[5px] flex items-center justify-center"
          >
            <img className={`${styles.copy_style} `} src={Copy} alt="" />
          </div>
        </div>
        <div
          onClick={() => handleShowNextLevel(item)}
          className="flex items-center font-normal text-scale-sm min-w-[138px] text-start "
        >
          <div>他的下级：</div>
          <div className="text-[#18A5F1] underline">
            {item?.direct_sub_count}
          </div>
        </div>
      </div>
      <div className="pb-2.5 flex justify-between">
        <div className="font-normal text-scale-sm">
          买币金额：
          <span className="text-[#0A0C0E]">{item?.buy_coin_amount}</span>
        </div>
        <div className="min-w-[138px] text-start font-normal text-scale-sm">
          卖币金额：
          <span className="text-[#0A0C0E]">{item?.sell_coin_amount}</span>
        </div>
      </div>
      <div className="flex justify-between">
        <div className="font-normal text-scale-sm text-[#7C8894]">
          状态：
          <span
            className={
              item?.account_status === 1 ? "text-[#04C38A]" : "text-[#FF3D54]"
            }
          >
            {item?.account_status === 1 ? "正常" : "冻结"}
          </span>
        </div>
        <div className="min-w-[138px] text-start font-normal text-scale-sm text-[#7C8894]">
          登录日期：
          <span className="text-[#0A0C0E]">
            {parseTime(item?.login_time, "{y}-{m}-{d}")}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={`flex flex-col flex-1 h-full overflow-hidden ${styles.level_info__container}`}
      id="nextInfo"
    >
      {/* 头部搜索和筛选 */}
      <div className="flex items-center h-8 pl-4 bg-[#fff] pb-1">
        <div className="relative flex items-center justify-end gap-2 menu_container">
          <div
            className="flex h-[24px] px-4 items-center justify-center gap-1 min-w-20 border border-[#EFF1F3] rounded-full cursor-pointer"
            onClick={showMenus}
          >
            <div className="text-[#0A0C0E] text-xs">
              {menuList[selectedMenu].title}
            </div>
            <img
              className={`h-[10px] mb-0.5 transition-transform ${styles.arrow_style} class ${isShow ? "-rotate-90" : "rotate-90"}`}
              src={RightArrow}
              alt=""
            />
          </div>

          {isShow && (
            <div className="absolute top-6 left-0 bg-[#fff] pt-2.5 z-10 rounded-[14px] shadow-lg">
              {menuList.map((value, index) => (
                <div
                  key={index}
                  className={`text-sm w-[114px] pb-2.5 h-10 flex items-center justify-center cursor-pointer ${
                    index === selectedMenu ? "text-[#05A9FC]" : "text-[#0A0C0E]"
                  }`}
                  onClick={() => {
                    setSelectedMenu(index);
                    setRequestParams({
                      ...requestParams,
                      page: 1,
                      order_type: menuList[index].value,
                    });
                    setIsShow(false);
                  }}
                >
                  {value.title}
                </div>
              ))}
            </div>
          )}
        </div>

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
            src={Search}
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
      <div className="flex flex-1 flex-col bg-[#EFF1F3] overflow-hidden px-[16px] mb-[100px]">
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
              threshold={200}
              loadMore={async () => {}}
              hasMore={hasMore}
            ></InfiniteScroll>
          )}
        </PullToRefresh>
      </div>

      {/* 会员详情弹窗 */}
      <Popup
        visible={showDetail}
        onClose={() => setShowDetail(false)}
        position="bottom"
        bodyStyle={{ borderTopLeftRadius: "8px", borderTopRightRadius: "8px" }}
      >
        <div className="mb-6">
          <div className="relative flex items-center justify-center w-full">
            <div className={`pt-3 text-base font-semibold`}>会员详情</div>
            <img
              onClick={() => setShowDetail(false)}
              src={CloseBtn}
              className={`w-[11px] absolute top-[15px] right-6 cursor-pointer`}
              alt=""
            />
          </div>

          {memberDetail && (
            <>
              <div className="bg-[#EFF1F3] rounded-xl py-3.5 mx-[18px] px-4 text-xs text-[#7C8894] mt-2">
                <div className="pb-2.5 flex justify-between">
                  <div className="flex items-center gap-2 text-sm font-normal">
                    <div className="text-[#0A0C0E] font-normal pt-[1px]">
                      {memberDetail.account}
                    </div>
                    <div
                      className="h-5 w-5 bg-[#F2F3F7] rounded-[5px] flex items-center justify-center cursor-pointer"
                      onClick={() => handleCopy(memberDetail.account)}
                    >
                      <img
                        className={`${styles.copy_style}`}
                        src={Copy}
                        alt=""
                      />
                    </div>
                  </div>
                  <div className="flex items-center font-normal text-sm min-w-[128px] text-start">
                    <div>状态：</div>
                    <div
                      className={`underline ${memberDetail.account_status === 1 ? "text-[#04C38A]" : "text-[#FF3D54]"}`}
                    >
                      {memberDetail.account_status === 1 ? "正常" : "冻结"}
                    </div>
                  </div>
                </div>
                <div className="flex justify-between">
                  <div className="text-sm font-normal">
                    登录日期：
                    <span className="text-[#0A0C0E]">
                      {parseTime(memberDetail?.login_time, "{y}-{m}-{d}")}
                    </span>
                  </div>
                  <div className="min-w-[128px] text-start font-normal text-sm">
                    注册日期：
                    <span className="text-[#0A0C0E]">
                      {parseTime(memberDetail.register_time, "{y}-{m}-{d}")}
                    </span>
                  </div>
                </div>
              </div>

              {/* 今日数据 */}
              <div>
                <div className="w-full text-start pl-4 text-[#000] text-xs pt-6 font-normal pb-2">
                  今日数据
                </div>
                <div className="flex justify-between border border-[#EFF1F3] rounded-xl mx-4 h-12 items-center px-4">
                  <div className="font-normal text-sm text-[#7C8894]">
                    买币金额：
                    <span className="text-[#0A0C0E]">
                      {memberDetail.today_buy_amount || "0"}
                    </span>
                  </div>
                  <div className="min-w-[128px] text-start text-[#7C8894] font-normal text-sm">
                    卖币金额：
                    <span className="text-[#0A0C0E]">
                      {memberDetail.today_sell_amount || "0"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 昨日数据 */}
              <div>
                <div className="w-full text-start pl-4 text-[#000] text-xs pt-6 font-normal pb-2">
                  昨日数据
                </div>
                <div className="flex justify-between border border-[#EFF1F3] rounded-xl mx-4 h-12 items-center px-4">
                  <div className="font-normal text-sm text-[#7C8894]">
                    买币金额：
                    <span className="text-[#0A0C0E]">
                      {memberDetail.yesterday_buy_amount || "0"}
                    </span>
                  </div>
                  <div className="min-w-[128px] text-start text-[#7C8894] font-normal text-sm">
                    卖币金额：
                    <span className="text-[#0A0C0E]">
                      {memberDetail.yesterday_sell_amount || "0"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 累计数据 */}
              <div>
                <div className="w-full text-start pl-6 text-[#000] text-xs pt-4 font-normal pb-2">
                  累计数据
                </div>
                <div className="flex justify-between border border-[#EFF1F3] rounded-xl mx-4 h-12 items-center px-4">
                  <div className="font-normal text-sm text-[#7C8894]">
                    买币金额：
                    <span className="text-[#0A0C0E]">
                      {memberDetail.total_buy_amount || "0"}
                    </span>
                  </div>
                  <div className="min-w-[128px] text-[#7C8894] text-start font-normal text-sm">
                    卖币金额：
                    <span className="text-[#0A0C0E]">
                      {memberDetail.total_sell_amount || "0"}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </Popup>
      {/* 会员下级弹窗 */}
      <Popup
        visible={showNextLevel}
        onClose={() => setShowNextLevel(false)}
        position="bottom"
        bodyStyle={{ borderTopLeftRadius: "8px", borderTopRightRadius: "8px" }}
      >
        <div className="mb-6">
          <div
            className={`relative flex items-center justify-center w-full ${styles.pop_top}`}
          >
            {lastLevelInfo && (
              <img
                v-if="lastLevelInfo"
                onClick={() => {
                  setLastLevelInfo([]);
                }}
                src={RightArrow}
                className="w-1.5 h-3 top-[15px] left-4 absolute rotate-180"
                alt=""
              />
            )}
            <div className={`pt-3 text-base font-semibold`}>
              {memberDetail?.account}的下级
            </div>
            <img
              onClick={() => setShowNextLevel(false)}
              src={CloseBtn}
              className={`w-[11px] h-[11px] absolute top-[15px] right-6 cursor-pointer `}
              alt=""
            />
          </div>
          {(lastLevelInfo || nextLevelInfo)?.map(
            (item: MemberInfo, index: number) => renderNextListItem(item, index)
          )}
        </div>
      </Popup>
      {/* 底部信息弹窗（根据active显示） */}
      <Popup
        visible={showBottom}
        onClose={() => setShowBottom(false)}
        position="bottom"
        bodyStyle={{
          backgroundColor: "#EFF1F3",
          borderTopLeftRadius: "14px",
          borderTopRightRadius: "14px",
        }}
        closeOnMaskClick={false}
        mask={false}
      >
        <div className="flex justify-center w-full">
          <div
            className="bg-[#fff] flex items-center gap-1 h-7 w-[72px] justify-center rounded-t-[14px] cursor-pointer"
            onClick={() => setShowBottomInfo(!showBottomInfo)}
          >
            <div className="text-[#05A9FC] text-sm">
              {!showBottomInfo ? "展示" : "隐藏"}
            </div>
            <img
              className={`mb-0.5 transition-transform  ${styles.arrow_style} ${showBottomInfo ? "rotate-180" : ""}`}
              src={ColorArrow}
              alt=""
            />
          </div>
        </div>
        <div
          className={`pb-6 bg-[#fff] ${showBottomInfo ? "rounded-t-[14px]" : ""}`}
        >
          <div
            className={`rounded-xl  px-4 text-xs text-[#7C8894] transition-all ${
              showBottomInfo ? "py-3.5" : "h-0 overflow-hidden"
            }`}
          >
            {/* 底部信息内容 */}
            <div className="pb-2.5 flex justify-between gap-10">
              <div className="text-sm font-normal w-[40%] flex justify-between">
                <div className="text-[#7C8894] text-[11px]">总注册：</div>
                <div className="text-[#0A0C0E] text-[11px]">
                  {bottomData?.total_register_count}人
                </div>
              </div>
              <div className="text-sm font-normal w-[40%] flex justify-between">
                <div className="text-[#7C8894] text-[11px]">
                  直属注册(其他):
                </div>
                <div className="text-[#0A0C0E] text-[11px]">
                  {bottomData?.direct_sub_register_count}人
                  <span className="text-[#7C8894]">
                    ({bottomData?.next_register_count}人)
                  </span>
                </div>
              </div>
            </div>
            <div className="pb-2.5 flex justify-between gap-10">
              <div className="text-sm font-normal w-[40%] flex justify-between">
                <div className="text-[#7C8894] text-[11px]">总买币：</div>
                <div className="text-[#0A0C0E] text-[11px]">
                  {bottomData?.total_buy_coin}{" "}
                  <span className="text-[#7C8894]">
                    ({bottomData?.total_buy_count}次)
                  </span>
                </div>
              </div>
              <div className="text-sm font-normal w-[40%] flex justify-between">
                <div className="text-[#7C8894] text-[11px]">直属买币:</div>
                <div className="text-[#0A0C0E] text-[11px]">
                  {bottomData?.direct_buy_coin}{" "}
                  <span className="text-[#7C8894]">
                    ({bottomData?.direct_buy_count}次)
                  </span>
                </div>
              </div>
            </div>
            <div className="pb-2.5 flex justify-between gap-10">
              <div className="text-sm font-normal w-[40%] flex justify-between">
                <div className="text-[#7C8894] text-[11px]">其他买币：</div>
                <div className="text-[#0A0C0E] text-[11px]">
                  {bottomData?.next_buy_coin}{" "}
                  <span className="text-[#7C8894]">
                    ({bottomData?.next_buy_count}次)
                  </span>
                </div>
              </div>
              <div className="text-sm font-normal w-[40%] flex justify-between">
                <div className="text-[#7C8894] text-[11px]">总卖币:</div>
                <div className="text-[#0A0C0E] text-[11px]">
                  {bottomData?.total_sell_coin}{" "}
                  <span className="text-[#7C8894]">
                    ({bottomData?.total_sell_count}次)
                  </span>
                </div>
              </div>
            </div>
            <div className="pb-2.5 flex justify-between gap-10">
              <div className="text-sm font-normal w-[40%] flex justify-between">
                <div className="text-[#7C8894] text-[11px]">直属卖币：</div>
                <div className="text-[#0A0C0E] text-[11px]">
                  {bottomData?.direct_sell_coin}{" "}
                  <span className="text-[#7C8894]">
                    ({bottomData?.direct_sell_count}次)
                  </span>
                </div>
              </div>
              <div className="text-sm font-normal w-[40%] flex justify-between">
                <div className="text-[#7C8894] text-[11px]">其他卖币:</div>
                <div className="text-[#0A0C0E] text-[11px]">
                  {bottomData?.next_sell_coin}{" "}
                  <span className="text-[#7C8894]">
                    ({bottomData?.next_sell_count}次)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Popup>
    </div>
  );
};

export default NextLevelInfo;
