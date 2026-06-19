import React from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { EscalationRecord, EscalationStatus } from '@/types';
import { formatDateTime } from '@/utils';
import styles from './index.module.scss';

interface EscalationCardProps {
  data: EscalationRecord;
  onViewTask?: () => void;
}

const statusConfig: Record<EscalationStatus, { class: string; label: string }> = {
  applied: { class: 'applied', label: '已申请' },
  accepted: { class: 'accepted', label: '已受理' },
  in_progress: { class: 'in_progress', label: '处理中' },
  feedback_given: { class: 'feedback_given', label: '已反馈' },
  resolved: { class: 'resolved', label: '已解决' },
  rejected: { class: 'rejected', label: '已驳回' }
};

const EscalationCard: React.FC<EscalationCardProps> = ({ data, onViewTask }) => {
  const config = statusConfig[data.status];

  const handleClick = () => {
    if (onViewTask) {
      onViewTask();
    } else {
      Taro.navigateTo({
        url: `/pages/task-detail/index?id=${data.taskId}`
      });
    }
  };

  return (
    <View className={styles.card} onClick={handleClick}>
      <View className={styles.header}>
        <Text className={styles.deptName}>{data.departmentName}</Text>
        <View className={classnames(styles.statusTag, styles[config.class])}>
          <Text>{config.label}</Text>
        </View>
      </View>

      <View className={styles.content}>
        <View className={styles.row}>
          <Text className={styles.label}>升级原因</Text>
          <Text className={styles.value}>{data.reason}</Text>
        </View>

        <View className={styles.row}>
          <Text className={styles.label}>申请时间</Text>
          <Text className={styles.value}>{formatDateTime(data.requestTime)}</Text>
        </View>

        {data.handler && (
          <View className={styles.row}>
            <Text className={styles.label}>处理人</Text>
            <Text className={styles.value}>{data.handler}</Text>
          </View>
        )}

        {data.responseNote && (
          <View className={styles.responseBox}>
            <Text className={styles.responseLabel}>处理备注</Text>
            <Text className={styles.responseText}>{data.responseNote}</Text>
          </View>
        )}
      </View>

      <View className={styles.footer}>
        <Text className={styles.hint}>点击查看关联任务 →</Text>
      </View>
    </View>
  );
};

export default EscalationCard;
