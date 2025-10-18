/**
 * 消息页面
 * @description 消息功能页面
 */

import type { Metadata } from 'next';
import MessagePageContent from './components/MessagePageContent';

export const metadata: Metadata = {
  title: '消息',
  description: '消息功能页面',
};

export default function MessagePage() {
  return <MessagePageContent />;
}
