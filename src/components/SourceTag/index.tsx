import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import type { SourceType } from '@/types';
import { sourceTextMap } from '@/types';
import styles from './index.module.scss';

interface SourceTagProps {
  source: SourceType;
  count?: number;
  size?: 'sm' | 'md';
}

const SourceTag: React.FC<SourceTagProps> = ({ source, count, size = 'md' }) => {
  const className = classnames(styles.tag, styles[source], styles[size]);

  return (
    <View className={className}>
      <Text className={styles.text}>{sourceTextMap[source]}</Text>
      {count !== undefined && count > 0 && (
        <Text className={styles.count}>{count}</Text>
      )}
    </View>
  );
};

export default SourceTag;
