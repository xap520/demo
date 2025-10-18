"use client";
import { useRouter } from 'next/navigation';
import styles from './index.module.scss';
import backIcon from '@/images/ucoin/back.png';

type Props = {
  title?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  onBack?: () => void;
  showBack?: boolean;
  className?: string;
};

export default function Header({ title, left, right, onBack, showBack = true, className }: Props) {
  const router = useRouter();
  const handleBack = () => {
    if (onBack) return onBack();
    router.back();
  };
  
  const renderLeft = () => {
    if (left) return left;
    if (showBack) {
      return (
        <img
          src={backIcon}
          alt="back"
          className={styles.backBtn}
          onClick={handleBack}
        />
      );
    }
    return null;
  };
  
  return (
    <div className={`${styles.header} ${className || ''}`}>
      <div className={styles.sideLeft}>{renderLeft()}</div>
      <div className={styles.title}>{title}</div>
      <div className={styles.sideRight}>{right}</div>
    </div>
  );
}


