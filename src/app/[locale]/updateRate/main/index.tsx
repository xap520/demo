"use client";
import { observer } from "mobx-react-lite";
import { NavBar, Picker, Toast } from "antd-mobile";
import React, { useEffect, useState } from "react";
import {
  updateMyDirectlyInfo,
  getMinMaxrate,
} from "@/services/share/index.service";
import styles from "./index.module.scss";
import { useRouter, useSearchParams } from "next/navigation";

const UpdateRate = () => {
  const [showPicker, setShowPicker] = useState<boolean>(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const [cureentRate, setCurrentRate] = useState<any>(searchParams.get("rate"));
  const [basicColumns, setBasicColumns] = useState<any>([]);

  const handeSubmit = (v: any) => {
    const params = {
      user_id: searchParams.get("user_id"),
      type: Number(searchParams.get("type")),
      rate: v[0],
    };

    updateMyDirectlyInfo(params).then((res: any) => {
      if (res.code === 0) {
        Toast.show("修改成功");
        setCurrentRate(v[0]);
        setShowPicker(false);
      } else {
        Toast.show({ content: res.message });
      }
    });
  };

  const onClickLeft = () => {
    router.back();
  };

  const renderLabel = (item: any) => {
    return <span>{item.value}%</span>;
  };

  const generateRateArray = (obj: any) => {
    const min = Number(obj.min_rate) * 10;
    const max = Number(obj.max_rate) * 10;

    return Array.from({ length: max - min + 1 }, (_, i) => {
      const num = (min + i) / 10;
      return { label: `${num}`, value: `${num}` };
    });
  };

  const getRateScope = async () => {
    try {
      const res: any = await getMinMaxrate({
        user_id: searchParams.get("user_id"),
        type: Number(searchParams.get("type")),
      });
      if (res.code === 0) {
        console.log("res=====>", res.data);
        const list: any = generateRateArray(res.data);
        setBasicColumns([list || []]);
      }
    } catch (error) {
      console.log("e=====>", error);
    }
  };

  useEffect(() => {
    getRateScope();
  }, []);
  return (
    <div
      className={`flex flex-col h-screen overflow-hidden  ${styles.update_rate_main_container}`}
    >
      <NavBar onBack={onClickLeft}>
        <div className="text-[#0A0C0E] text-base font-[600] flex flex-col justify-center items-center">
          <div>
            修改下级{Number(searchParams.get("type")) === 1 ? "买" : "卖"}
            币返佣比例
          </div>
        </div>
      </NavBar>
      <div className="w-[100%] flex-1 p-4 overflow-hidden bg-[#EFF1F3]">
        <div
          onClick={() => {
            setShowPicker(true);
          }}
          className="bg-[#fff] flex items-center justify-between h-12 rounded-xl px-4"
        >
          <div className="">费率</div>
          <div className="flex items-center gap-3">
            <div>{cureentRate}%</div>
            <img
              src={require("@/images/ucoin/share/right_arrow_gray.png")}
              alt=""
              className={styles.right_arrow}
            />
          </div>
        </div>
        <div className="bg-[#F4F6FA] rounded-[14px] text-[#7C8894] pl-4 pr-3 py-2 text-[10px] text-start mt-3">
          修改后立即生效，该比例不得高于平台给您的契约比例。 <br></br>
          您的佣金为费率差，如平台给您3%，您设置商户买币返佣比例为2%，费率差为1%，商户进行买币10000，您得佣金
          10000*1%=100。下级代理佣金为10000*2%=200。
        </div>
      </div>
      <Picker
        columns={basicColumns}
        visible={showPicker}
        renderLabel={renderLabel}
        onClose={() => {
          setShowPicker(false);
        }}
        onConfirm={(v) => {
          handeSubmit(v);
        }}
      />
    </div>
  );
};

export default observer(UpdateRate);
