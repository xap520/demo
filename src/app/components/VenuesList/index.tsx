import { venues } from '@/constants/common';
import { useTranslations } from 'next-intl';
import styles from './index.module.scss';
export default () => {
  const t = useTranslations();

  return (
    <div className={styles.container}>
      {venues.map((item) => (
        <div className={styles.item} key={item.label}>
          {t(item.label)}
        </div>
      ))}
    </div>
  );
};
