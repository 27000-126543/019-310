import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import type { AlertLevel } from '@/types';
import { levelTextMap } from '@/types';
import styles from './index.module.scss';

interface AlertLevelTagProps {
  level: AlertLevel;
  showIcon?: boolean;
  size?: 'sm' | 'md';
}

const AlertLevelTag: React.FC<AlertLevelTagProps> = ({ level, showIcon = true, size = 'md' }) => {
  const className = classnames(styles.tag, styles[level], styles[size]);

  return (
    <View className={className}>
      {showIcon && <Text className={styles.icon}>●</Text>}
      <Text className={styles.text}>{levelTextMap[level]}</Text>
    </View>
  );
};

export default AlertLevelTag;
