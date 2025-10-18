'use client';

import styles from './content.module.css';
import { observer } from 'mobx-react-lite';
import VenuesList from '../components/VenuesList';
const Content = () => {
  return (
    <div className={styles.container}>
      <div>首页内容</div>
      <VenuesList />

      {/* <GameTypeList /> */}
    </div>
  );
};

export default observer(Content);
