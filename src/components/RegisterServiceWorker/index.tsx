'use client';

import { useEffect } from 'react';

export default function Home() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register(`/sw.js?v=${process.env.NEXT_PUBLIC_VERSION}`)
        .then((registration) => {
          console.log(
            'ServiceWorker注册成功:',
            registration,
            process.env.NEXT_PUBLIC_VERSION
          );
          if (registration.waiting) {
            // 有新的serviceworker等待
            setTimeout(() => {
              location.reload();
            }, 200);
          }
        })
        .catch((error) => {
          console.error('ServiceWorker注册失败:', error);
        });
    }
  }, []);

  return <div>service worker版本号 {process.env.NEXT_PUBLIC_VERSION}</div>;
}
