/**
 * 用户资料业务 Store
 */

import { makeAutoObservable, runInAction } from 'mobx';

export interface UserProfile {
  id: string;
  im_id: string;
  nickname: string;
  avatar: string;
  phone?: string;
  email?: string;
  remark?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

class UserStore {
  currentUser: UserProfile | null = null;
  loading: boolean = false;
  error: string | null = null;

  constructor() {
    makeAutoObservable(this);
  }

  /**
   * 通过业务接口获取当前用户资料
   */
  async fetchCurrentUser(): Promise<UserProfile | null> {
    try {
      runInAction(() => {
        this.loading = true;
        this.error = null;
      });

      const { getUserInfo } = await import('@/services/user');
      const data = await getUserInfo();
      runInAction(() => {
        this.currentUser = data || null;
      });
      return this.currentUser;
    } catch (error: any) {
      runInAction(() => {
        this.error = error?.message || String(error);
      });
      return null;
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }
}

const userStore = new UserStore();
export default userStore;
export type { UserStore };


