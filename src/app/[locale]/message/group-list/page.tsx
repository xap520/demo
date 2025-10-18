'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Header from '@/app/components/Header';
import SearchBar from '@/components/SearchBar';
import styles from './GroupList.module.scss';
import defaultAvatar from '@/images/ucoin/user.png';
import { buildResourceUrl } from '@/utils/global';
import { useRouter } from 'next/navigation';

type GroupItem = { groupID: string; name: string; faceUrl?: string };

export default function GroupListPage() {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState<GroupItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const { default: imStore } = await import('@/stores/im.store');
        const ready = await imStore.ensureIMReady();
        if (!ready) { setGroups([]); return; }
        const list = await imStore.getGroupList();
        console.log('【群组列表】获取群组列表结果:', list);
        // 统一处理头像URL
        const withFace = await Promise.all((list || []).map(async g => ({
          ...g,
          faceUrl: await buildResourceUrl(g.faceUrl || ''),
        })));
        if (!cancelled) setGroups(withFace);
      } catch (e) {
        console.error('【群组列表】加载失败:', e);
        if (!cancelled) setGroups([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    if (!kw) return groups;
    return groups.filter(g => (g.name || '').toLowerCase().includes(kw));
  }, [groups, keyword]);

  const handleClick = (g: GroupItem) => {
    router.push(`/chat/group/${g.groupID}`);
  };

  return (
    <div className={styles.wrapper}>
      <Header title="群聊" />
      <div className={styles.searchWrap}>
        <SearchBar value={keyword} onChange={setKeyword} placeholder="搜索" />
      </div>
      <div className={styles.list}>
        {loading ? (
          <div className={styles.loading}>加载中...</div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>暂无群聊</div>
        ) : (
          filtered.map(g => (
            <div key={g.groupID} className={styles.item} onClick={() => handleClick(g)}>
              <img
                src={g.faceUrl || (defaultAvatar as unknown as string)}
                alt={g.name}
                className={styles.avatar}
                onError={(e) => { (e.currentTarget as HTMLImageElement).src = defaultAvatar as unknown as string; }}
              />
              <div className={styles.name}>{g.name || '群名称'}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}


