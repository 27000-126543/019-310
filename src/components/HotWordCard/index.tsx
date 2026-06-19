import React from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { HotWord } from '@/types';
import AlertLevelTag from '@/components/AlertLevelTag';
import SourceTag from '@/components/SourceTag';
import { formatTime } from '@/utils';
import styles from './index.module.scss';

interface HotWordCardProps {
  data: HotWord;
  onClick?: () => void;
}

const HotWordCard: React.FC<HotWordCardProps> = ({ data, onClick }) => {
  const trendIcon = data.trend === 'up' ? '↑' : data.trend === 'down' ? '↓' : '→';
  const trendClass = classnames(styles.trend, {
    [styles.trendUp]: data.trend === 'up',
    [styles.trendDown]: data.trend === 'down',
    [styles.trendStable]: data.trend === 'stable'
  });

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      Taro.navigateTo({
        url: `/pages/detail/index?id=${data.id}`
      });
    }
  };

  return (
    <View className={classnames(styles.card, styles[data.level])} onClick={handleClick}>
      <View className={styles.header}>
        <View className={styles.keywordRow}>
          <Text className={styles.keyword}>{data.keyword}</Text>
          <AlertLevelTag level={data.level} size="sm" />
        </View>
        <View className={styles.countRow}>
          <Text className={styles.count}>{data.count}</Text>
          <Text className={styles.countLabel}>条提及</Text>
          <View className={trendClass}>
            <Text>{trendIcon}</Text>
            <Text>{Math.abs(data.growthRate)}%</Text>
          </View>
        </View>
      </View>

      <View className={styles.sources}>
        <SourceTag source="service" count={data.sources.service} size="sm" />
        <SourceTag source="social" count={data.sources.social} size="sm" />
        <SourceTag source="forum" count={data.sources.forum} size="sm" />
      </View>

      <View className={styles.branches}>
        <Text className={styles.branchesLabel}>涉及网点：</Text>
        <Text className={styles.branchesText}>{data.relatedBranches.join('、')}</Text>
      </View>

      <View className={styles.footer}>
        <Text className={styles.time}>{formatTime(data.updatedAt)}更新</Text>
        <Text className={styles.arrow}>查看详情 ›</Text>
      </View>
    </View>
  );
};

export default HotWordCard;
