'use client';

import React, { useRef, forwardRef, useImperativeHandle } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

interface QrCodeDownloadProps {
  downloadUrl: string;
  size?: number;
}

export interface QrCodeDownloadRef {
  saveQRCode: () => void;
}

const QrCodeDownload = forwardRef<QrCodeDownloadRef, QrCodeDownloadProps>(
  ({ downloadUrl, size = 68 }, ref) => {
    const qrRef = useRef<HTMLDivElement>(null);

    const saveQRCode = () => {
      if (!qrRef.current) return;

      const canvas = qrRef.current.querySelector('canvas');
      if (!canvas) return;

      try {
        const image = canvas.toDataURL('image/png').replace('image/png', 'image/octet-stream');
        const link = document.createElement('a');
        link.download = 'qrcode.png';
        link.href = image;
        link.click();
      } catch (error) {
        console.error('保存二维码失败:', error);
      }
    };

    useImperativeHandle(ref, () => ({
      saveQRCode
    }));

    return (
      <div ref={qrRef}>
        <QRCodeCanvas
          value={downloadUrl}
          size={size}
          bgColor="#FFFFFF"
          fgColor="#000000"
        />
      </div>
    );
  }
);

export default QrCodeDownload;