'use client';
import { useTheme } from 'next-themes';
// import { useEffect, useState } from 'react';

const ThemeChange = () => {
  const { theme, setTheme } = useTheme();
  // const [mounted, setMounted] = useState(false);

  // useEffect(() => {
  //   setMounted(true);
  // }, []);
  // if(!mounted){
  //   return null
  // }
  return (
    <div>
      <div>{theme}</div>
      <button
        type='button'
        onClick={() => {
          setTheme('light');
        }}
      >
        白天
      </button>
      <button
        type='button'
        onClick={() => {
          setTheme('dark');
        }}
      >
        黑夜
      </button>
    </div>
  );
};

export default ThemeChange;
