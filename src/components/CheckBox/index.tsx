import { ReactNode, useEffect, useState } from 'react';
import './index.css';

const CheckBox = (props: {
  checked: boolean;
  type?: string;
  // eslint-disable-next-line no-unused-vars
  onChange: (checked: boolean) => void;
  children?: ReactNode | string;
}) => {
  const { checked = false, type = 'square', onChange } = props;
  const [hasCheck, setHasCheck] = useState(checked);
  useEffect(() => {
    onChange(hasCheck);
  }, [hasCheck, onChange]);
  if (type === 'square') {
    return (
      <div
        className={`op-checkbox-icon ${checked ? 'op-checkbox-icon-checked' : ''}`}
        onClick={() => {
          setHasCheck((pre) => !pre);
        }}
      ></div>
    );
  }
  return (
    <div
      className={`op-checkbox-circle-icon ${checked ? 'op-checkbox-circle-icon-checked' : ''}`}
      onClick={() => {
        setHasCheck((pre) => !pre);
      }}
    ></div>
  );
};

export default CheckBox;
