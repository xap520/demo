'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/app/components/Header';
import SearchBar from '@/components/SearchBar';
import styles from './index.module.scss';
import addNewFriendIcon from '@/images/ucoin/contact/add_newfriend.png';
import liveServiceIcon from '@/images/ucoin/contact/live_service.png';
import newFriendIcon from '@/images/ucoin/contact/new_friend.png';
import myGroupIcon from '@/images/ucoin/contact/my_group.png';
import { fetchCustomerServiceList, CustomerServiceItem } from '@/services/contact/index.service';
import defaultAvatar from '@/images/ucoin/user.png';

type ContactItem = {
  id: string;
  name: string;
  avatar?: string;
};

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('');

// 参考更常见的“拼音分段法”：用代表字划分 A-Z 边界，结合中文拼音排序比较
function getInitialLetter(name: string): string {
  if (!name) return '#';
  const ch = name.trim()[0];
  if (!ch) return '#';
  if (/^[A-Za-z]$/.test(ch)) return ch.toUpperCase();
  const collator = new Intl.Collator('zh-Hans-u-co-pinyin');
  // A-Z 的代表字（边界字），常用于首字母判断
  // 后续如果需要精准匹配拼音，可考虑使用pinyin-pro库吧，团好料那边也没有使用库
  const anchors = ['啊','芭','擦','搭','蛾','发','噶','哈','击','喀','垃','妈','拿','哦','啪','期','然','撒','塌','挖','昔','压','匝'];
  const lettersAZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  for (let i = anchors.length - 1; i >= 0; i--) {
    if (collator.compare(ch, anchors[i]) >= 0) {
      return lettersAZ[i];
    }
  }
  return '#';
}

export default function ContactPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [activeLetter, setActiveLetter] = useState<string>('');

  // 处理点击好友跳转到聊天页面
  const handleFriendClick = (friend: ContactItem) => {
    console.log('【通讯录】点击好友:', friend);
    router.push(`/chat/${friend.id}?nickname=${encodeURIComponent(friend.name)}&avatar=${encodeURIComponent(friend.avatar || '')}`);
  };

  // // 模拟数据：按首字母分组
  // const grouped = useMemo(() => {
  //   const map = new Map<string, ContactItem[]>();
  //   LETTERS.forEach(l => map.set(l, []));
  //   // mock 已注释，改为等待 IM 数据注入
  //   // const demo: ContactItem[] = [];
  //   // demo.forEach(item => { ... });
  //   const filtered = new Map<string, ContactItem[]>();
  //   return filtered;
  // }, [search]);

  // 分区Refs与容器Ref
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({} as Record<string, HTMLDivElement | null>);

  const handleIndexClick = (letter: string) => {
    const el = sectionRefs.current[letter];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // 用 state 持有分组结果以替换上面的 useMemo 空结构
  const [groupedState, setGroupedState] = useState<Map<string, ContactItem[]>>(new Map());
  type CustomerServiceView = CustomerServiceItem & { avatar: string };
  const [csList, setCsList] = useState<CustomerServiceView[]>([]);

  // 根据实际数据设置默认的activeLetter
  useEffect(() => {
    if (groupedState.size > 0 && !activeLetter) {
      // 获取第一个有数据的分组
      const firstLetter = [...groupedState.keys()].sort((a, b) => {
        if (a === '#') return 1;
        if (b === '#') return -1;
        return a.localeCompare(b);
      })[0];
      
      if (firstLetter) {
        setActiveLetter(firstLetter);
      }
    }
  }, [groupedState, activeLetter]);

  // 监听滚动，联动右侧索引高亮（向上/向下都准确）
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ordered = [...groupedState.keys()].sort((a, b) => {
      if (a === '#') return 1;
      if (b === '#') return -1;
      return a.localeCompare(b);
    });

    const onScroll = () => {
      const scrollTop = container.scrollTop;
      // 阈值：距离顶部 60px 以内算当前分组
      let current = ordered[0] || '';
      for (const letter of ordered) {
        const el = sectionRefs.current[letter];
        if (!el) continue;
        const offset = el.offsetTop - scrollTop;
        if (offset <= 60) {
          current = letter;
        } else {
          break;
        }
      }
      if (current) {
        setActiveLetter(current);
      }
    };

    container.addEventListener('scroll', onScroll, { passive: true });
    // 初始化时也计算一次
    requestAnimationFrame(onScroll);

    return () => container.removeEventListener('scroll', onScroll);
  }, [groupedState]);

  // 接入腾讯 IM：拉取好友列表并填充分组
  useEffect(() => {
    let cancelled = false;
    async function fetchFriends() {
      try {
        const { default: imStore } = await import('@/stores/im.store');
        
        // 确保IM状态正常
        const isReady = await imStore.ensureIMReady();
        if (!isReady) {
          console.warn('【通讯录】IM状态异常，无法获取好友列表');
          return;
        }
        
        console.log('【通讯录】开始获取好友列表...');
        const list = await imStore.getFriendList();
        console.log('【通讯录】获取好友列表结果:', list);
        
        // 预取全局baseUrl，避免并发获取导致部分相对路径未拼接
        const { default: baseInfoStore } = await import('@/stores/baseInfo.store');
        if (!baseInfoStore.baseUrl) {
          await baseInfoStore.fetchBaseInfo();
        }
        const base = baseInfoStore.baseUrl?.replace(/\/$/, '') || '';
        const toUrl = (p?: string) => {
          if (!p) return '';
          if (/^https?:\/\//i.test(p)) return p;
          const rel = p.replace(/^\//, '');
          return base ? `${base}/${rel}` : p;
        };

        // 标准化：nick + avatar（拼接baseUrl）并分组
        const normalized: ContactItem[] = await Promise.all(
          list.map(async (u: any, idx: number) => {
            const name: string = u?.profile?.nick || u?.nick || u?.userID || '';
            const avatarSrc = toUrl(u?.profile?.avatar || '');
            return { id: u?.userID || String(idx), name, avatar: avatarSrc };
          })
        );
        const map = new Map<string, ContactItem[]>();
        LETTERS.forEach(l => map.set(l, []));
        normalized.forEach((u: ContactItem) => {
          const key = getInitialLetter(u.name);
          if (!map.has(key)) map.set(key, []);
          map.get(key)!.push(u);
        });
        const collator = new Intl.Collator('zh-Hans-u-co-pinyin');
        const filtered = new Map<string, ContactItem[]>();
        map.forEach((lst, key) => {
          const l = lst.filter(i => i.name.includes(search)).sort((a, b) => collator.compare(a.name, b.name));
          if (l.length > 0) filtered.set(key, l);
        });
        if (!cancelled) {
          console.log('【通讯录】好友列表分组完成:', filtered);
          setGroupedState(filtered);
        }
      } catch (e) {
        console.error('【通讯录】联系人拉取失败:', e);
      }
    }
    fetchFriends();
    // 拉取平台客服列表
    (async () => {
      try {
        const list = await fetchCustomerServiceList();
        // 预取baseUrl，避免并发竞态
        const { default: baseInfoStore } = await import('@/stores/baseInfo.store');
        if (!baseInfoStore.baseUrl) {
          await baseInfoStore.fetchBaseInfo();
        }
        const base = baseInfoStore.baseUrl?.replace(/\/$/, '') || '';
        const toUrl = (p?: string) => {
          if (!p) return '';
          if (/^https?:\/\//i.test(p)) return p;
          const rel = p.replace(/^\//, '');
          return base ? `${base}/${rel}` : p;
        };
        const withAvatar = (list || []).map((cs) => ({
          ...cs,
          avatar: toUrl(cs.face_url)
        }));
        if (!cancelled) setCsList(withAvatar);
      } catch (e) {
        console.warn('拉取客服列表失败:', e);
      }
    })();
    return () => { cancelled = true; };
  }, [search]);

  // 监听好友列表更新事件
  useEffect(() => {
    const handleFriendListUpdate = () => {
      console.log('【通讯录】收到好友列表更新事件，重新拉取数据');
      // 重新拉取好友列表
      async function refetchFriends() {
        try {
          const { default: imStore } = await import('@/stores/im.store');
          
          // 确保IM状态正常
          const isReady = await imStore.ensureIMReady();
          if (!isReady) {
            console.warn('【通讯录】IM状态异常，无法重新获取好友列表');
            return;
          }
          
          console.log('【通讯录】重新获取好友列表...');
          const list = await imStore.getFriendList();
          console.log('【通讯录】重新获取好友列表结果:', list);

          // 预取全局baseUrl，避免并发导致拼接缺失
          const { default: baseInfoStore } = await import('@/stores/baseInfo.store');
          if (!baseInfoStore.baseUrl) {
            await baseInfoStore.fetchBaseInfo();
          }
          const base = baseInfoStore.baseUrl?.replace(/\/$/, '') || '';
          const toUrl = (p?: string) => {
            if (!p) return '';
            if (/^https?:\/\//i.test(p)) return p;
            const rel = p.replace(/^\//, '');
            return base ? `${base}/${rel}` : p;
          };
          
          // 标准化：nick + avatar（拼接baseUrl）并分组
          const normalized: ContactItem[] = list.map((u: any, idx: number) => {
            const name: string = u?.profile?.nick || u?.nick || u?.userID || '';
            const avatarSrc = toUrl(u?.profile?.avatar || '');
            return { id: u?.userID || String(idx), name, avatar: avatarSrc };
          });
          const map = new Map<string, ContactItem[]>();
          LETTERS.forEach(l => map.set(l, []));
          normalized.forEach((u: ContactItem) => {
            const key = getInitialLetter(u.name);
            if (!map.has(key)) map.set(key, []);
            map.get(key)!.push(u);
          });
          const collator = new Intl.Collator('zh-Hans-u-co-pinyin');
          const filtered = new Map<string, ContactItem[]>();
          map.forEach((lst, key) => {
            const l = lst.filter(i => i.name.includes(search)).sort((a, b) => collator.compare(a.name, b.name));
            if (l.length > 0) filtered.set(key, l);
          });
          console.log('【通讯录】重新分组完成:', filtered);
          setGroupedState(filtered);
        } catch (e) {
          console.error('【通讯录】重新拉取好友列表失败:', e);
        }
      }
      refetchFriends();
    };

    window.addEventListener('friendListUpdated', handleFriendListUpdate);
    return () => {
      window.removeEventListener('friendListUpdated', handleFriendListUpdate);
    };
  }, [search]);

  // 处理新朋友点击
  const handleNewFriendsClick = () => {
    router.push('/contact/friend-requests');
  };

  // 处理加号点击
  const handleAddFriendClick = () => {
    router.push('/contact/add-friend');
  };

  return (
    <div className={styles.wrapper}>
      <Header
        title="通讯录"
        right={
          <div className={styles.headerRightIcon} onClick={handleAddFriendClick}>
            <img 
              src={addNewFriendIcon} 
              alt="添加好友" 
              className={styles.addIcon}
            />
          </div>
        }
      />

      {/* 顶部搜索 */}
      <div className={styles.searchWrap}>
        <SearchBar value={search} onChange={setSearch} placeholder="搜索" />
      </div>

      {/* 内容区：置顶 + 分组列表 */}
      <div className={styles.content} ref={containerRef}>
        {/* 置顶区域 */}
        <div className={styles.pinnedSection}>
          <div className={styles.pinnedItem} onClick={handleNewFriendsClick}>
            <img src={newFriendIcon as unknown as string} alt="新的朋友" className={styles.pinnedIconImg} />
            <div className={styles.pinnedTitle}>新的朋友</div>
          </div>
          <div className={styles.pinnedItem} onClick={() => router.push('/message/group-list')}>
            <img src={myGroupIcon as unknown as string} alt="我的群聊" className={styles.pinnedIconImg} />
            <div className={styles.pinnedTitle}>我的群聊</div>
          </div>
          {/* <div className={styles.pinnedItem}>
            <div className={styles.pinnedIcon} />
            <div className={styles.pinnedTitle}>官方客服</div>
            <img src={liveServiceIcon as unknown as string} alt="官方认证" className={styles.officialBadge} />
          </div> */}
          {/* 平台客服列表 */}
          {csList.map((cs) => (
            <div key={cs.im_id} className={styles.pinnedItem}>
              <img 
                src={(cs.avatar || (defaultAvatar as unknown as string)) as unknown as string}
                alt={cs.nickname}
                className={styles.csAvatar}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).onerror = null;
                  (e.currentTarget as HTMLImageElement).src = defaultAvatar as unknown as string;
                }}
              />
              <div className={styles.pinnedTitle}>{cs.nickname || cs.account || cs.im_id}</div>
              <img src={liveServiceIcon as unknown as string} alt="官方认证" className={styles.officialBadge} />
            </div>
          ))}
        </div>

        {/* 按字母分组列表 */}
        {[...groupedState.keys()].sort((a, b) => {
          if (a === '#') return 1;
          if (b === '#') return -1;
          return a.localeCompare(b);
        }).map(letter => (
          <div
            key={letter}
            ref={(el: HTMLDivElement | null) => { sectionRefs.current[letter] = el; }}
            data-letter={letter}
            className={styles.section}
          >
            <div className={styles.sectionHeader}>{letter}</div>
            <div className={styles.list}>
              {groupedState.get(letter)!.map(item => (
                <div key={item.id} className={styles.item} onClick={() => handleFriendClick(item)}>
                  <img 
                    src={((item.avatar as any) || (defaultAvatar as unknown as string)) as unknown as string}
                    alt={item.name}
                    className={styles.itemAvatarImg}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).onerror = null;
                      (e.currentTarget as HTMLImageElement).src = defaultAvatar as unknown as string;
                    }}
                  />
                  <div className={styles.itemMain}>
                    <div className={styles.itemName}>{item.name}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 右侧字母导航 - 只显示有数据的分组 */}
      <div className={styles.indexBar}>
        {[...groupedState.keys()].sort((a, b) => {
          if (a === '#') return 1;
          if (b === '#') return -1;
          return a.localeCompare(b);
        }).map(letter => (
          <div
            key={letter}
            className={`${styles.indexItem} ${activeLetter === letter ? styles.active : ''}`}
            onClick={() => handleIndexClick(letter)}
          >
            {letter}
          </div>
        ))}
      </div>
    </div>
  );
}