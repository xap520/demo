'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Header from '@/app/components/Header';
import SearchBar from '@/components/SearchBar';
import styles from './CreateGroup.module.scss';
import defaultAvatar from '@/images/ucoin/user.png';
import { buildResourceUrl } from '@/utils/global';
import iconChecked from '@/images/ucoin/mesaage/checkbox_checked.png';
import iconUnchecked from '@/images/ucoin/mesaage/checkbox_unchecked.png';
import emptySearch from '@/images/ucoin/mesaage/search_none.png';

type FriendItem = {
  userID: string;
  nick: string; // 只用于搜索（昵称）
  name: string; // 展示用
  avatar: string;
};

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('');

function getInitialLetter(name: string): string {
  if (!name) return '#';
  const ch = name.trim()[0];
  if (!ch) return '#';
  if (/^[A-Za-z]$/.test(ch)) return ch.toUpperCase();
  const collator = new Intl.Collator('zh-Hans-u-co-pinyin');
  const anchors = ['啊','芭','擦','搭','蛾','发','噶','哈','击','喀','垃','妈','拿','哦','啪','期','然','撒','塌','挖','昔','压','匝'];
  const lettersAZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  for (let i = anchors.length - 1; i >= 0; i--) {
    if (collator.compare(ch, anchors[i]) >= 0) return lettersAZ[i];
  }
  return '#';
}

export default function CreateGroupPage() {
  const router = useRouter();
  const params = useParams();
  const [keyword, setKeyword] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [friends, setFriends] = useState<FriendItem[]>([]);
  const [selectedMap, setSelectedMap] = useState<Map<string, FriendItem>>(new Map());

  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({} as Record<string, HTMLDivElement | null>);
  const [activeLetter, setActiveLetter] = useState('');

  useEffect(() => {
    const loadFriends = async () => {
      setIsLoading(true);
      try {
        const { default: imStore } = await import('@/stores/im.store');
        const ready = await imStore.ensureIMReady();
        if (!ready) {
          setFriends([]);
          setIsLoading(false);
          return;
        }
        const list = await imStore.getFriendList?.();
        const mapped: FriendItem[] = (list || []).map((u: any) => ({
          userID: u.userID,
          nick: u.profile?.nick || u.nick || '',
          name: u.profile?.nick || u.nick || u.userID,
          avatar: u.profile?.avatar || ''
        }));
        // 统一头像URL
        const withAvatar: FriendItem[] = await Promise.all(mapped.map(async f => ({
          ...f,
          avatar: await buildResourceUrl(f.avatar || '')
        })));
        setFriends(withAvatar);
      } catch (e) {
        console.error('【建群】加载好友失败:', e);
        setFriends([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadFriends();
  }, [params?.locale]);

  // 仅按昵称模糊搜索
  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    if (!kw) return friends;
    return friends.filter(f => (f.nick || '').toLowerCase().includes(kw));
  }, [friends, keyword]);

  // 分组
  const grouped = useMemo(() => {
    const map = new Map<string, FriendItem[]>();
    LETTERS.forEach(l => map.set(l, []));
    filtered.forEach(f => {
      const letter = getInitialLetter(f.name);
      const key = LETTERS.includes(letter) ? letter : '#';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(f);
    });
    // 清理空分组
    for (const k of Array.from(map.keys())) {
      if ((map.get(k) || []).length === 0) map.delete(k);
    }
    return map;
  }, [filtered]);

  // 默认高亮第一个有数据的分组
  useEffect(() => {
    if (grouped.size && !activeLetter) {
      const first = [...grouped.keys()].sort((a, b) => a.localeCompare(b))[0];
      if (first) setActiveLetter(first);
    }
  }, [grouped, activeLetter]);

  const handleIndexClick = (letter: string) => {
    const el = sectionRefs.current[letter];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const toggleSelect = (item: FriendItem) => {
    setSelectedMap(prev => {
      const next = new Map(prev);
      if (next.has(item.userID)) next.delete(item.userID); else next.set(item.userID, item);
      return next;
    });
  };

  const selectedCount = selectedMap.size;
  const canSubmit = selectedCount >= 1;
  const isAllSelected = friends.length > 0 && selectedCount === friends.length;

  const handleToggleSelectAll = () => {
    setSelectedMap(() => {
      if (isAllSelected) {
        return new Map();
      }
      const next = new Map<string, FriendItem>();
      friends.forEach(f => next.set(f.userID, f));
      return next;
    });
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    const members = Array.from(selectedMap.values());
    console.log('【建群】成员:', members);
    try {
      const { createGroup } = await import('@/services/group/index.service');
      // 默认群名：前3个昵称拼接
      const names = members.map(m => m.nick || m.name).filter(Boolean);
      const groupName = names.slice(0, 3).join('、') + (members.length > 3 ? ` 等${members.length}人` : '');
      const im_ids = members.map(m => m.userID);
      const res = await createGroup({ im_ids, group_name: groupName, face_url: '', scenario: 1 });
      console.log('【建群】创建成功:', res);
      // 跳转群聊页
      router.push(`/chat/group/${res.group_id}`);
    } catch (e) {
      console.error('【建群】创建失败:', e);
      // TODO: Toast 提示失败
    }
  };

  return (
    <div className={styles.wrapper}>
      <Header title="选择联系人" onBack={() => router.back()} />

      <div className={styles.searchBarWrap}>
        <SearchBar value={keyword} onChange={setKeyword} placeholder="搜索" />
      </div>

      <div className={styles.content} ref={containerRef}>
        {isLoading && <div className={styles.loading}>加载中...</div>}

        {!isLoading && grouped.size === 0 && (
          <div className={styles.empty}>
            {keyword ? (
              <>
                <div className={styles.emptyText}>
                  没有找到“<span className={styles.keyword}> {keyword} </span>”相关结果
                </div>
                <img src={emptySearch} alt="无搜索结果" className={styles.emptyImg} />
              </>
            ) : (
              <div className={styles.emptyText}>暂无联系人</div>
            )}
          </div>
        )}

        {!isLoading && grouped.size > 0 && (
          <div className={styles.list}>
            {[...grouped.keys()].sort((a, b) => a.localeCompare(b)).map(letter => (
              <div key={letter} ref={(el: HTMLDivElement | null) => { sectionRefs.current[letter] = el; }}>
                <div className={styles.sectionHeader}>{letter}</div>
                {(grouped.get(letter) || []).map(item => (
                  <div key={item.userID} className={styles.item} onClick={() => toggleSelect(item)}>
                    <div className={styles.itemLeft}>
                      <img
                        src={selectedMap.has(item.userID) ? iconChecked : iconUnchecked}
                        alt={selectedMap.has(item.userID) ? '已选' : '未选'}
                        className={styles.checkboxIcon}
                      />
                    </div>
                    <img
                      src={item.avatar || defaultAvatar}
                      alt={item.name}
                      className={styles.avatar}
                      onError={e => (e.currentTarget.src = defaultAvatar)}
                    />
                    <div className={styles.name}>{item.name}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* 右侧索引 */}
        <div className={styles.indexBar}>
          {[...grouped.keys()].sort((a, b) => a.localeCompare(b)).map(letter => (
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

      {/* 已选与提交 */}
      <div className={styles.footer}>
        <button className={styles.selectAll} onClick={handleToggleSelectAll}>
          <img
            src={isAllSelected ? iconChecked : iconUnchecked}
            alt={isAllSelected ? '全不选' : '全选'}
            className={styles.selectAllIcon}
          />
          <span className={styles.selectAllText}>全选</span>
        </button>
        <button className={`${styles.submitBtn} ${canSubmit ? styles.enabled : styles.disabled}`} onClick={handleSubmit} disabled={!canSubmit}>
          选中{selectedCount > 0 ? `(${selectedCount})` : ''}
        </button>
      </div>
    </div>
  );
}


