"use client";

import { observer } from "mobx-react-lite";
import { NavBar, Tabs } from "antd-mobile";
import React, { useEffect, useState } from "react";
import { getMemberInfo, getAesToken } from "@/services/share/index.service";
import Home from "../home";
import MyCommission from "../myCommission";
import SharePromotion from "../sharePromotion";
import MyStastics from "../myStastics";
import OpenAccount from "../openAccount";
import RebateRatio from "../rebateRatio";
import NextLevelinfo from "../nextLevelinfo";
import NextLevelTrade from "../nextLevelTrade";
import styles from "./index.module.scss";
import { useRouter, useSearchParams } from "next/navigation";
type TabCompProps = {
  memberInfo: any;
  active: number;
  onCallParent?: () => void;
};

const Main = () => {
  const tabList: {
    title: string;
    component: React.ComponentType<TabCompProps>;
    key: string;
  }[] = [
    {
      title: "首页",
      component: Home as React.ComponentType<TabCompProps>,
      key: "home",
    },
    {
      title: "推广分享",
      component: SharePromotion as React.ComponentType<TabCompProps>,
      key: "sharePromotion",
    },
    {
      title: "我的数据",
      component: MyStastics as React.ComponentType<TabCompProps>,
      key: "myStastics",
    },
    {
      title: "我的佣金",
      component: MyCommission as React.ComponentType<TabCompProps>,
      key: "myCommission",
    },
    {
      title: "下级信息",
      component: NextLevelinfo as React.ComponentType<TabCompProps>,
      key: "nextLevelinfo",
    },
    {
      title: "下级交易",
      component: NextLevelTrade as React.ComponentType<TabCompProps>,
      key: "nextLevelTrade",
    },
    {
      title: "直属开户",
      component: OpenAccount as React.ComponentType<TabCompProps>,
      key: "openAccount",
    },
    {
      title: "返佣比例",
      component: RebateRatio as React.ComponentType<TabCompProps>,
      key: "rebateRatio",
    },
  ];
  const searchParams = useSearchParams();
  const [active, setActive] = useState<number>(
    searchParams.get("active")
      ? tabList.findIndex(
          (item: any) => item.key === searchParams.get("active")
        )
      : 0
  );
  const [memberInfo, setMemberInfo] = useState<any>(null);
  const [hiddenHeader, setHiddenHeader] = useState<boolean>(
    localStorage.getItem("IS_JUMP") === "1"
  );
  const router = useRouter();

  useEffect(() => {
    console.log("0-0-0-0-0-0更新了");

    if (searchParams.get("token")) {
      getTokenParams();
    } else {
      getInfo();
    }
  }, []);

  const getTokenParams = async () => {
    localStorage.setItem("IS_JUMP", "1");
    setHiddenHeader(true);
    const token = searchParams.get("token") || "";
    const param = { pass_token: token };
    getAesToken(param).then((response: any) => {
      if (response.code === 0) {
        localStorage.setItem("LOGIN_TOKEN", response.data.token);
        localStorage.setItem("CHAT_TOKEN", response.data.token);
        const newUrl = window.location.pathname; // 只保留路径部分
        window.history.replaceState(null, "", newUrl);
        getInfo();
      }
    });
  };

  const getInfo = async () => {
    console.log("0------0");

    getMemberInfo({}).then((res: any) => {
      setMemberInfo(res.data);
    });
  };

  const onClickLeft = () => {
    router.back();
  };

  const changeTab = (key: string | number) => {
    const keyName =
      tabList.find((item: any, index: number) => index === Number(key))?.key ||
      "";
    const url = new URL(window.location.href);
    url.searchParams.set("active", keyName);

    // 使用 history.replaceState 不会触发路由变化
    window.history.replaceState({}, "", url.toString());
    setActive(Number(key));
  };

  const ActiveComponent = tabList[active].component;
  return (
    <div
      className={`flex flex-col h-screen overflow-hidden border ${styles.main_container}`}
    >
      {!hiddenHeader && (
        <NavBar onBack={onClickLeft}>
          <div className="text-[#0A0C0E] text-base font-[600] flex flex-col justify-center items-center">
            <div>分享赚钱</div>
            <div className="h-1 w-6 rounded bg-[#05A9FC]"></div>
          </div>
        </NavBar>
      )}
      <div className="w-[100%] flex-1 overflow-hidden">
        <Tabs activeKey={String(active)} onChange={(key) => changeTab(key)}>
          {tabList.map((item, index) => (
            <Tabs.Tab title={item.title} key={String(index)}>
              {active === index && memberInfo && (
                <ActiveComponent
                  onCallParent={() => {
                    changeTab("3");
                  }}
                  memberInfo={memberInfo}
                  active={active}
                />
              )}
            </Tabs.Tab>
          ))}
        </Tabs>
      </div>
    </div>
  );
};

export default observer(Main);
