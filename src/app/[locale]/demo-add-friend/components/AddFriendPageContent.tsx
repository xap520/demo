'use client';

import React, { useState } from 'react';
import { Button, Input, TextArea, Toast } from 'antd-mobile';
import Header from '@/app/components/Header';
import { searchFriend, applyAddFriend, SearchFriendResponse } from '@/services/friend/addFriend.service';
import styles from './AddFriendPageContent.module.scss';

const AddFriendPageContent: React.FC = () => {
  const [searchKeyword, setSearchKeyword] = useState(''); // 搜索关键词
  const [searchResult, setSearchResult] = useState<SearchFriendResponse | null>(null); // 搜索结果
  const [searchLoading, setSearchLoading] = useState(false); // 搜索加载状态
  
  const [formData, setFormData] = useState({
    content: '', // 好友用户ID 或者用户账号
    remark: '', // 好友备注
    source: 'AddSource_Type_H5', // 加好友来源 - 固定为H5
    wording: '' // 附言信息
  });
  const [addLoading, setAddLoading] = useState(false); // 添加好友加载状态

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 搜索好友
  const handleSearchFriend = async () => {
    if (!searchKeyword.trim()) {
      Toast.show('请输入要搜索的用户ID或账号');
      return;
    }

    setSearchLoading(true);
    setSearchResult(null);

    try {
      console.log('🔍 开始搜索好友:', searchKeyword);

      const result = await searchFriend({
        content: searchKeyword.trim(),
        scenario: 1 // 搜索框场景
      });

      if (result && result.user_id) {
        setSearchResult(result);
        // 自动填充用户ID到添加好友表单
        setFormData(prev => ({
          ...prev,
          content: result.user_id || ''
        }));
        Toast.show('搜索成功！请填写备注和附言信息后添加好友');
      } else {
        Toast.show('未找到该用户或用户数据不完整');
        setSearchResult(null);
      }

    } catch (error) {
      console.error('❌ 搜索好友异常:', error);
      Toast.show('搜索失败，请重试');
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSubmit = async () => {
    // 验证必填字段
    if (!formData.content.trim()) {
      Toast.show('请先搜索好友或输入好友ID');
      return;
    }

    if (!formData.source.trim()) {
      Toast.show('请输入加好友来源');
      return;
    }

    // 检查是否搜索到了用户
    if (!searchResult) {
      Toast.show('请先搜索好友确认用户信息');
      return;
    }

    // 建议用户填写备注和附言
    if (!formData.remark.trim() && !formData.wording.trim()) {
      Toast.show('建议填写备注或附言信息，让好友更容易识别您');
    }

    setAddLoading(true);

    try {
      console.log('🚀 开始申请添加好友...');
      console.log('📋 用户填写的表单数据:', {
        原始数据: formData,
        处理后数据: {
          content: formData.content.trim(),
          remark: formData.remark.trim(),
          source: formData.source.trim(),
          wording: formData.wording.trim()
        },
        搜索到的用户信息: searchResult
      });

      // 调用加好友接口
      const result = await applyAddFriend({
        content: formData.content.trim(),
        remark: formData.remark.trim(),
        source: formData.source.trim(),
        wording: formData.wording.trim()
      });

      if (result) {
        console.log('📋 处理API响应:', {
          code: result.code,
          message: result.message,
          status: result.status,
          statusType: typeof result.status
        });
        
        // 根据code和status判断结果
        if (result.code === 0 && result.status === true) {
          Toast.show('添加成功！');
          // 清空表单
          setFormData({
            content: '',
            remark: '',
            source: 'AddSource_Type_H5',
            wording: ''
          });
          setSearchResult(null); // 清空搜索结果
          setSearchKeyword(''); // 清空搜索关键词
        } else if (result.code === 0 && result.status === false) {
          Toast.show('添加失败，请重试');
        } else if (result.code !== 0) {
          Toast.show(`请求失败: ${result.message || '未知错误'}`);
        } else {
          Toast.show(`未知状态: code=${result.code}, status=${result.status}`);
        }
      } else {
        Toast.show('请求失败，请重试');
      }

    } catch (error) {
      console.error('❌ 加好友请求异常:', error);
      Toast.show('网络错误，请重试');
    } finally {
      setAddLoading(false);
    }
  };

  const handleBack = () => {
    if (typeof window !== 'undefined') {
      window.history.back();
    }
  };

  return (
    <div className={styles.wrapper}>
      {/* 使用公共Header组件 */}
      <Header 
        title="添加好友" 
        onBack={handleBack}
      />
      
      {/* 表单内容 */}
      <div className={styles.content}>
        {/* 搜索好友区域 */}
        <div className={styles.searchSection}>
          <h3 className={styles.sectionTitle}>搜索好友</h3>
          <div className={styles.searchForm}>
            <div className={styles.searchInput}>
              <Input
                placeholder="请输入用户ID或账号"
                value={searchKeyword}
                onChange={setSearchKeyword}
                className={styles.input}
              />
              <Button
                color="primary"
                size="small"
                loading={searchLoading}
                onClick={handleSearchFriend}
                className={styles.searchButton}
              >
                {searchLoading ? '搜索中...' : '搜索'}
              </Button>
            </div>
            
            {/* 搜索结果 */}
            {searchResult && (
              <div className={styles.searchResult}>
                <div className={styles.userInfo}>
                  <div className={styles.avatar}>
                    {searchResult.user_id ? searchResult.user_id.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className={styles.userDetails}>
                    <div className={styles.userName}>用户ID: {searchResult.user_id || '未知'}</div>
                    <div className={styles.userImId}>IM账号: {searchResult.im_id || '未知'}</div>
                    {searchResult.is_check && (
                      <div className={styles.verifyNote}>⚠️ 该用户需要验证</div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 添加好友表单 */}
        <div className={styles.form}>
          <h3 className={styles.sectionTitle}>添加好友</h3>
          <div className={styles.formItem}>
            <label className={styles.label}>
              好友ID <span className={styles.required}>*</span>
            </label>
            <Input
              placeholder="搜索后自动填充，或手动输入"
              value={formData.content}
              onChange={(value) => handleInputChange('content', value)}
              className={styles.input}
            />
            {searchResult && (
              <div className={styles.helpText}>
                ✅ 已通过搜索获取用户ID，如需修改可手动编辑
              </div>
            )}
          </div>

          <div className={styles.formItem}>
            <label className={styles.label}>
              好友备注
            </label>
            <Input
              placeholder="请输入好友备注（建议填写，方便识别）"
              value={formData.remark}
              onChange={(value) => handleInputChange('remark', value)}
              className={styles.input}
            />
            <div className={styles.helpText}>
              为好友设置一个备注名称，方便在好友列表中识别
            </div>
          </div>

          <div className={styles.formItem}>
            <label className={styles.label}>
              加好友来源 <span className={styles.required}>*</span>
            </label>
            <Input
              placeholder="AddSource_Type_H5（H5来源）"
              value={formData.source}
              onChange={(value) => handleInputChange('source', value)}
              className={styles.input}
              readOnly
            />
            <div className={styles.helpText}>
              固定为H5来源，无需修改
            </div>
          </div>

          <div className={styles.formItem}>
            <label className={styles.label}>
              附言信息
            </label>
            <TextArea
              placeholder="请输入附言信息（建议填写，让好友更容易识别您）"
              value={formData.wording}
              onChange={(value) => handleInputChange('wording', value)}
              className={styles.textarea}
              rows={3}
            />
            <div className={styles.helpText}>
              发送给好友的验证消息，让好友知道您是谁
            </div>
          </div>

          <div className={styles.submitButton}>
            <Button
              color="primary"
              size="large"
              block
              loading={addLoading}
              onClick={handleSubmit}
            >
              {addLoading ? '添加中...' : '发送好友申请'}
            </Button>
          </div>
        </div>

        {/* 说明信息 */}
        <div className={styles.tips}>
          <h3>使用说明：</h3>
          <ul>
            <li>好友ID或账号：输入要添加的好友的用户ID或账号</li>
            <li>好友备注：为好友设置一个备注名称（可选）</li>
            <li>加好友来源：说明是通过什么方式添加的好友</li>
            <li>附言信息：发送给好友的验证消息（可选）</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AddFriendPageContent;
