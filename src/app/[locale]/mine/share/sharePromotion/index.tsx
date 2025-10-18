'use client';

// import React, { useRef } from "react";
// import QrCodeDownload from "../qrCodeDownload/index";
import { copyToClipboard } from "@/utils/index";
import { Toast, SpinLoading } from "antd-mobile";
import styles from "./index.module.scss";
import Copy from "@/images/ucoin/share/copy.png";
import AddFriend from "@/images/ucoin/share/add_friend.png";
import Tips from "@/images/ucoin/share/tips.png";
import ProxyProgress from "@/images/ucoin/share/proxy_bg.svg";
// import Share from "@/images/ucoin/share/share.png";
// import Wechat from "@/images/ucoin/share/wechat.png";
// import Circle from "@/images/ucoin/share/circle.png";
// import QQ from "@/images/ucoin/share/qq.png";
// import Facebook from "@/images/ucoin/share/facebook.png";
// import Telegram from "@/images/ucoin/share/telegram.png";
// import Whatsapp from "@/images/ucoin/share/whatsapp.png";
// import Line from "@/images/ucoin/share/line.png";

const InviteFriends = ({ memberInfo }: any) => {
  // const childRef = useRef<any>(null);

  // const downLoadCode = () => {
  //   if (childRef.current) {
  //     childRef.current.saveQRCode();
  //   }
  // };

  const copy = (e: any) => {
    copyToClipboard(e)
      .then(() => {
        Toast.show({ content: "复制成功" });
      })
      .catch(() => {
        Toast.show({ content: "复制失败，请手动复制" });
      });
  };

  return (
    <div className={` ${styles.share_container} h-full`}>
      {!memberInfo && (
        <div className="h-screen flex pt-[40%] justify-center">
          <SpinLoading color="primary" />{" "}
        </div>
      )}
      {memberInfo && (
        <div
          className={`flex flex-col h-full overflow-scroll bg-[#EFF1F3] px-4 py-[11px]`}
        >
          {/* 邀请好友 */}
          <div className="bg-white rounded-xl pt-2 pb-[26px] pr-4 pl-[22px] text-scale-xs">
            <div>
              <div className="flex items-center justify-start w-full gap-x-1.5">
                <img src={AddFriend} width={13} height={13} alt="" />
                <span className="text-[#000] text-scale-sm font-medium pt-[2px]">
                  邀请好友
                </span>
              </div>
              {/* 暂时隐藏 */}
              <div className="pb-3 mt-2">
                <div className="w-full bg-[#F2F3F7] flex justify-between px-2.5 py-1 rounded">
                  <div>我的邀请码</div>
                  <div
                    className="flex items-center gap-2"
                    onClick={() => copy(memberInfo?.invite_code)}
                  >
                    <span className="text-[#000] text-scale-xs font-normal">
                      {memberInfo?.invite_code}
                    </span>
                    <img src={Copy} width={12} height={12} alt="" />
                  </div>
                </div>
              </div>
              {/* <div className="border-t border-[rgb(211,215,218)] mt-[13px] flex items-end">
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
                      className="h-6 w-6 bg-[#F2F3F7] rounded-[5px] flex items-center justify-center"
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
          {/* 代理教程 */}
          <div className="bg-white rounded-xl pt-2 pb-[26px] pr-4 pl-[22px] text-scale-xs mt-2">
            <div className="w-full">
              <div className="flex items-center justify-start w-full gap-x-1.5 [&_img]:w-[13px] [&_img]:h-[13px]">
                <img src={Tips} className="w-[13px] h-[13px]" alt="" />
                <span className="text-[#000] text-scale-sm font-medium pt-[2px]">
                  代理教程
                </span>
              </div>
              <div className="w-full mt-2">
                <img src={ProxyProgress} className="w-full" alt="" />
              </div>
            </div>
          </div>
          {/* 举例说明 */}
          <div className="bg-white rounded-xl pt-2 pb-[26px] pr-4 pl-[22px] text-scale-base mt-2 mb-[60px]">
            <div>
              <div className="flex items-center justify-start w-full gap-x-1.5">
                <span className="text-[#000] font-medium pt-[2px]">
                  举例说明如下：
                </span>
              </div>
              <div className="w-full mt-2">
                <div className="w-full text-start">
                  假设A大代理当前费率为3%，（10000有效交易*3%=300返佣），A在本站第一个发现商机，马上发展了B1、B2和B3，B1又往下发展了C1和C2，B2无下级，B3发展了比较有实力的C3，第二天，B1本人的有效交易为1000，B2本人的有效交易为2000，B3本人的有效交易为3000，C1本人的有效交易为2700，C2本人的有效交易为3000，C3本人的有效交易达5000。
                  <br />
                  <br />
                  那么他们之间的收益计算方式如下：
                  <br />
                  <br />
                  1、什么是极差返佣比？
                  <br />
                  极差返佣比是指：在本期结算中，当前代理对应的返佣比例与其直属下级对应的返佣比例相减得出的差额被称为极差返佣比例。
                  <br />
                  <br />
                  举例说明：假设A对应的返佣比例为3%；直属下级B1对应的返佣比例为2%；直属下级B3对应的返佣比例为3%。根据计算，A与B1的极差返佣比例为：3%-2%=1%；A与B3的极差返佣比例为：3%-2%=1%。代理可设定直属下级的返佣比例。
                  <br />
                  <br />
                  2、B1的收益计算方式如下：
                  <br />
                  (1)B1说明：B1的佣金来源于其直属下级C1和C2贡献；
                  <br />
                  (2)B1的直属业绩：即B1的直属下级C1、C2给A贡献的业绩，计算公式为：直属业绩=C1有效交易（2700）+C2有效交易（3000）=2700+3000=5700；
                  <br />
                  (3)B1的其他业绩：因B1的直属下级C1、C2没有发展下级，所以B1的其他业绩为0；
                  <br />
                  (4)B1的总业绩：总业绩=直属业绩+其他业绩=5700+0=5700；
                  <br />
                  (5)B1的返佣比例：B1对应的返佣比例是2%；
                  <br />
                  (6)B1与C1/C2的极差比例：因B1的直属下级C1的返佣比例为1.5%，所以B1与C1极差返佣比例为2%-1.5%=0.5%；因直属下级C2的返佣比例为1.5%，所以B1与C2极差返佣比例为2%-1.5%=0.5%；
                  <br />
                  (7)B1的直属佣金：直属佣金=直属业绩*极差比例=5700*（(B1)2%-(C12)1.5%）=28.5；
                  <br />
                  (8)B1的其他佣金：因C1和C2没有下级，所以B1没有其他佣金，即其他佣金=0；
                  <br />
                  (9)B1的本期佣金：本期佣金=直属佣金+其他佣金=28.5+0=28.5。
                  <br />
                  <br />
                  3、B2的收益计算方式如下：
                  <br />
                  (1)B2说明：因B2没有下级，所以B2没有佣金，即B2的本期佣金=0。
                  <br />
                  <br />
                  4、B3的收益方式如下：
                  <br />
                  (1)B3说明：B3的佣金来源于其直属下级C3贡献；
                  <br />
                  (2)B3的直属业绩：即B3的直属下级C3给B3贡献的业绩，计算公式为：直属业绩=C3有效交易=5000=5000；
                  <br />
                  (3)B3的其他业绩：因B3的直属下级C3没有发展下级，所以B3的其他业绩为0；
                  <br />
                  (4)B3的总业绩：总业绩=直属业绩+其他业绩=5000+0=5000；
                  <br />
                  (5)B3的返佣比例：因B3对应的返佣比例是2%；
                  <br />
                  (6)B3与C3的极差比例：因B3的直属下级C3的返佣比例为2%，所以B3与C3极差返佣比例为2%-2%=0%；
                  <br />
                  (7)B3的直属佣金：直属佣金=直属业绩*极差比例=5000*（(B3)2%-(C3)2%）=0；
                  <br />
                  (8)B3的其他佣金：因C3没有发展下级，所以B3没有其他佣金；即其他佣金=0；
                  <br />
                  (9)B3的本期佣金：本期佣金=直属佣金+其他佣金=0+0=0。
                  <br />
                  <br />
                  5、A的收益计算方式如下：
                  <br />
                  (1)A说明：A的佣金来源除了直属下级B1、B2和B3贡献，还有来自其他下级C1、C2和C3贡献；
                  <br />
                  (2)A的直属业绩：即A的直属下级B1、B2和B3给A贡献的业绩，计算公式为：直属业绩=B1有效交易+B2有效交易+B3有效交易=1000+2000+3000=6000；
                  <br />
                  (3)A的其他业绩：即A的其他下级C1、C2和C3贡献，计算公式为：其他业绩=C1有效交易+C2有效交易+C3有效交易=2700+3000+5000=10700；
                  <br />
                  (4)A的总业绩：总业绩=直属业绩+其他业绩=6000+10700=16700；
                  <br />
                  (5)A的返佣比例：A的返佣比例为3%；
                  <br />
                  (6)A与B1/B2/B3的极差比例：因A的直属下级B1的返佣比例为2%，所以A与B1极差返佣比例为3%-2%=1%；因直属下级B2的返佣比例为2%，所以A与B2极差返佣比例为3%-2%=1%；因直属下级B3的返佣比例为2%，所以A与B3的极差为3%-2%=1%；
                  <br />
                  (7)直属佣金=直属业绩*极差比例=6000*（(A)3%-(B123)2%）=60；
                  <br />
                  (8)A的其他佣金：其他佣金=B1的总业绩*极差返佣比例+B2的总业绩*极差返佣比例+B3的总业绩*极差返佣比例=5700*1%+0+5000*1%=107；
                  <br />
                  (9)A的本期佣金：本期佣金=直属佣金+其他佣金=60+107=167。
                  <br />
                  {/* <br />
                  6、三级代理补充说明：
                  <br />
                  三级代理即可横向发展同时也可以纵向发展；为了便于解说，本文只取2层结构作为例子阐述。 */}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InviteFriends;
