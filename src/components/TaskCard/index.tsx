import React from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { DisposalTask, TaskStatus } from '@/types';
import { statusTextMap } from '@/types';
import AlertLevelTag from '@/components/AlertLevelTag';
import { formatTime, formatDateTime } from '@/utils';
import styles from './index.module.scss';

interface TaskCardProps {
  data: DisposalTask;
  onClick?: () => void;
}

const statusClassMap: Record<TaskStatus, string> = {
  pending: 'statusPending',
  processing: 'statusProcessing',
  completed: 'statusCompleted'
};

const TaskCard: React.FC<TaskCardProps> = ({ data, onClick }) => {
  const completedSteps = data.steps.filter(s => s.status === 'completed').length;
  const totalSteps = data.steps.length;
  const progress = Math.round((completedSteps / totalSteps) * 100);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      Taro.navigateTo({
        url: `/pages/task-detail/index?id=${data.id}`
      });
    }
  };

  return (
    <View className={styles.card} onClick={handleClick}>
      <View className={styles.header}>
        <View className={styles.left}>
          <Text className={styles.hotword}>{data.hotword}</Text>
          <AlertLevelTag level={data.level} size="sm" />
        </View>
        <View className={classnames(styles.status, styles[statusClassMap[data.status]])}>
          <Text>{statusTextMap[data.status]}</Text>
        </View>
      </View>

      <Text className={styles.customer}>
        客户：{data.customerName} · {data.customerPhone}
      </Text>
      <Text className={styles.branch}>网点：{data.branch}</Text>

      <View className={styles.description}>
        <Text className={styles.descriptionText}>{data.description}</Text>
      </View>

      {data.escalation?.escalated && (
        <View className={styles.escalation}>
          <Text className={styles.escalationLabel}>⚠ 已升级</Text>
          <Text className={styles.escalationText}>
            {data.escalation.department}：{data.escalation.reason}
          </Text>
        </View>
      )}

      <View className={styles.progress}>
        <View className={styles.progressBar}>
          <View
            className={classnames(styles.progressFill, {
              [styles.progressHigh]: progress >= 100,
              [styles.progressMid]: progress >= 50 && progress < 100,
              [styles.progressLow]: progress < 50
            })}
            style={{ width: `${progress}%` }}
          />
        </View>
        <Text className={styles.progressText}>
          进度 {completedSteps}/{totalSteps} ({progress}%)
        </Text>
      </View>

      <View className={styles.footer}>
        <View className={styles.footerItem}>
          <Text className={styles.footerLabel}>负责人</Text>
          <Text className={styles.footerValue}>{data.operator}</Text>
        </View>
        <View className={styles.footerItem}>
          <Text className={styles.footerLabel}>截止</Text>
          <Text className={styles.footerValue}>{formatDateTime(data.deadline)}</Text>
        </View>
      </View>

      <View className={styles.createdAt}>
        <Text>创建于 {formatTime(data.createdAt)}</Text>
      </View>
    </View>
  );
};

export default TaskCard;
