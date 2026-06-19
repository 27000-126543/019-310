import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import type { VisitRecord } from '@/types';
import { formatDateTime } from '@/utils';
import styles from './index.module.scss';

interface RecordCardProps {
  data: VisitRecord;
  onClick?: () => void;
}

const statusMap = {
  satisfied: { text: '满意', class: 'statusSatisfied' },
  partially_satisfied: { text: '基本满意', class: 'statusPartial' },
  unsatisfied: { text: '不满意', class: 'statusUnsatisfied' }
};

const RecordCard: React.FC<RecordCardProps> = ({ data, onClick }) => {
  const statusInfo = statusMap[data.status];

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Text
          key={i}
          className={classnames(styles.star, i <= data.satisfaction && styles.starActive)}
        >
          ★
        </Text>
      );
    }
    return stars;
  };

  return (
    <View className={styles.card} onClick={onClick}>
      <View className={styles.header}>
        <View className={styles.left}>
          <Text className={styles.hotword}>{data.hotword}</Text>
          <View className={classnames(styles.status, styles[statusInfo.class])}>
            <Text>{statusInfo.text}</Text>
          </View>
        </View>
        <Text className={styles.time}>{formatDateTime(data.visitTime)}</Text>
      </View>

      <View className={styles.customerInfo}>
        <Text className={styles.customerName}>{data.customerName}</Text>
        <Text className={styles.branch}>· {data.branch}</Text>
      </View>

      <View className={styles.satisfaction}>
        <Text className={styles.satisfactionLabel}>满意度：</Text>
        <View className={styles.stars}>{renderStars()}</View>
        <Text className={styles.satisfactionNum}>{data.satisfaction}.0</Text>
      </View>

      <View className={styles.result}>
        <Text className={styles.resultText}>{data.result}</Text>
      </View>

      {data.followUp && (
        <View className={styles.followUp}>
          <Text className={styles.followUpLabel}>后续跟进：</Text>
          <Text className={styles.followUpText}>{data.followUp}</Text>
        </View>
      )}

      <View className={styles.footer}>
        <Text className={styles.operator}>回访人：{data.operator}</Text>
      </View>
    </View>
  );
};

export default RecordCard;
