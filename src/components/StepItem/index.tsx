import React, { useState } from 'react';
import { View, Text, Button, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { TaskStep, TaskStepStatus } from '@/types';
import { formatDateTime } from '@/utils';
import styles from './index.module.scss';

interface StepItemProps {
  step: TaskStep;
  index: number;
  isLast: boolean;
  canEdit: boolean;
  onUpdate?: (step: TaskStep) => void;
}

const statusClassMap: Record<TaskStepStatus, string> = {
  pending: 'pending',
  in_progress: 'inProgress',
  completed: 'completed'
};

const StepItem: React.FC<StepItemProps> = ({ step, index, isLast, canEdit, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [resultText, setResultText] = useState(step.result || '');

  const handleStart = () => {
    if (!canEdit) return;
    const updated: TaskStep = {
      ...step,
      status: 'in_progress',
      operator: '当前用户'
    };
    onUpdate?.(updated);
  };

  const handleComplete = () => {
    if (!canEdit) return;
    if (!resultText.trim()) {
      Taro.showToast({ title: '请填写处置结果', icon: 'none' });
      return;
    }
    const updated: TaskStep = {
      ...step,
      status: 'completed',
      result: resultText,
      completedAt: new Date().toISOString(),
      operator: '当前用户'
    };
    onUpdate?.(updated);
    setIsEditing(false);
    Taro.showToast({ title: '已完成', icon: 'success' });
  };

  const handleUpload = () => {
    Taro.chooseImage({
      count: 1,
      success: () => {
        Taro.showToast({ title: '已上传截图', icon: 'success' });
      }
    });
  };

  return (
    <View className={styles.wrapper}>
      <View className={styles.connector}>
        <View className={classnames(styles.dot, styles[statusClassMap[step.status]])}>
          <Text className={styles.dotIndex}>{index + 1}</Text>
        </View>
        {!isLast && <View className={styles.line} />}
      </View>

      <View className={styles.content}>
        <View className={styles.header}>
          <Text className={styles.name}>{step.name}</Text>
          <View className={classnames(styles.statusTag, styles[statusClassMap[step.status]])}>
            <Text>
              {step.status === 'completed' ? '已完成' : step.status === 'in_progress' ? '进行中' : '待处理'}
            </Text>
          </View>
        </View>

        <Text className={styles.description}>{step.description}</Text>

        {(step.result || isEditing) && (
          <View className={styles.resultBox}>
            <Text className={styles.resultLabel}>处置结果：</Text>
            {isEditing ? (
              <Textarea
                className={styles.textarea}
                value={resultText}
                onInput={(e) => setResultText(e.detail.value)}
                placeholder="请填写本步骤的处置结果..."
                maxlength={500}
                autoHeight
              />
            ) : (
              <Text className={styles.resultText}>{step.result}</Text>
            )}
          </View>
        )}

        {step.completedAt && (
          <View className={styles.meta}>
            <Text className={styles.metaText}>完成人：{step.operator}</Text>
            <Text className={styles.metaText}>完成时间：{formatDateTime(step.completedAt)}</Text>
          </View>
        )}

        {canEdit && step.status !== 'completed' && (
          <View className={styles.actions}>
            {step.status === 'pending' && (
              <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={handleStart}>
                开始处理
              </Button>
            )}
            {step.status === 'in_progress' && !isEditing && (
              <>
                <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={() => setIsEditing(true)}>
                  填写结果
                </Button>
                <Button className={classnames(styles.btn, styles.btnSecondary)} onClick={handleUpload}>
                  上传截图
                </Button>
              </>
            )}
            {isEditing && (
              <>
                <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={handleComplete}>
                  完成本步
                </Button>
                <Button
                  className={classnames(styles.btn, styles.btnSecondary)}
                  onClick={() => {
                    setIsEditing(false);
                    setResultText(step.result || '');
                  }}
                >
                  取消
                </Button>
              </>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

export default StepItem;
