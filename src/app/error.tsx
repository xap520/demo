'use client'; // Error boundaries must be Client Components

import { useEffect } from 'react';
import styles from './error.module.scss';
//  import VConsole from 'vconsole';

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.log(JSON.stringify(error));
    // const vConsole = new VConsole();
    // or init with options

    // const vConsole = new VConsole({ theme: 'dark' });
  }, [error]);

  return (
    <div className={styles.container}>
      <h2>Something went wrong!</h2>
      <button
        onClick={
          // Attempt to recover by trying to re-render the segment
          () => reset()
        }
      >
        Try again
      </button>
    </div>
  );
}
