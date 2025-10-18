/**
 * BaseInfo 全局 Store：负责获取并缓存 /v1/base_info
 */
import { makeAutoObservable, runInAction } from 'mobx';

export interface BaseInfo {
  aws_domain: string;
  android_download?: string;
  desktop_customer_url?: string;
  desktop_customer_access_url?: string;
}

class BaseInfoStore {
  info: BaseInfo | null = null;
  loading = false;
  error: string | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  get baseUrl(): string {
    return this.info?.aws_domain || '';
  }

  async fetchBaseInfo(force = false): Promise<BaseInfo | null> {
    if (this.info && !force) return this.info;
    try {
      runInAction(() => {
        this.loading = true;
        this.error = null;
      });

      const { request } = await import('@/utils/request');
      const res = await request({ url: '/v1/base_info', method: 'post' });
      const data: BaseInfo | undefined = res?.data;
      runInAction(() => {
        this.info = data || null;
      });
      return this.info;
    } catch (e: any) {
      runInAction(() => {
        this.error = e?.message || String(e);
      });
      return null;
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }
}

const baseInfoStore = new BaseInfoStore();
export default baseInfoStore;
export type { BaseInfoStore };


