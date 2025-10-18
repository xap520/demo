"use client";
/* eslint-disable no-unused-vars */

import React from 'react';
import styles from './index.module.scss';
import searchIcon from '@/images/ucoin/mesaage/search.png';

export type SearchBarProps = {
  value: string;
  onChange: (_: string) => void;
  onSubmit?: (_: string) => void;
  placeholder?: string;
  className?: string;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
};

export default function SearchBar(props: SearchBarProps) {
  const {
    value,
    onChange,
    onSubmit,
    placeholder = '搜索',
    className = '',
    inputProps
  } = props;
  const handleKeyPress: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === 'Enter' && onSubmit) {
      onSubmit(value.trim());
    }
  };

  return (
    <div className={`${styles.container} ${className}`}>
      <div className={styles.box}>
        <div className={styles.iconWrap}>
          <img src={searchIcon} alt="搜索" className={styles.iconImg} />
        </div>
        <input
          className={styles.input}
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyPress={handleKeyPress}
          {...inputProps}
        />
      </div>
    </div>
  );
}
