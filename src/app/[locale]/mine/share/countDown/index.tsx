'use client';

import React, { useState, useEffect } from 'react';

interface CountdownProps {
  totalSeconds: number;
  onEnd?: () => void;
  className?: string;
}

const Countdown: React.FC<CountdownProps> = ({ 
  totalSeconds, 
  onEnd, 
  className = '' 
}) => {
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);

  useEffect(() => {
    setRemainingSeconds(totalSeconds);
  }, [totalSeconds]);

  useEffect(() => {
    if (remainingSeconds <= 0) {
      onEnd?.();
      return;
    }

    const timer = setInterval(() => {
      setRemainingSeconds(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          onEnd?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [remainingSeconds, onEnd]);

  // 格式化时间为 HH:mm:ss
  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return [
      hours.toString().padStart(2, '0'),
      minutes.toString().padStart(2, '0'),
      secs.toString().padStart(2, '0')
    ].join(':');
  };

  return (
    <div className={`countdown ${className}`}>
      {formatTime(remainingSeconds)}
    </div>
  );
};

export default Countdown;