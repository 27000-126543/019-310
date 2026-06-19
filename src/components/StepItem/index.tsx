import React, { useState, useEffect } from 'react';
import { View, Text, Button, Textarea, Image } from '@tarojs/components';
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
  onStart?: () => void;
  onSaveResult?: (result: string, screenshots: string[]) => void;
  onComplete?: (result: string, screenshots: string[]) => void;
  isLastStep?: boolean;
}

const statusClassMap: Record<TaskStepStatus, string> = {
  pending: 'pending',
  in_progress: 'inProgress',
  completed: 'completed'
};

const StepItem: React.FC<StepItemProps> = ({
  step,
  index,
  isLast,
  canEdit,
  onStart,
  onSaveResult,
  onComplete,
  isLastStep = false
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [resultText, setResultText] = useState(step.result || '');
  const [screenshots, setScreenshots] = useState<string[]>(step.screenshots || []);
  const [saveIndicator, setSaveIndicator] = useState(false);

  useEffect(() => {
    setResultText(step.result || '');
    setScreenshots(step.screenshots || []);
  }, [step.result, step.screenshots]);

  const showSavedIndicator = () => {
    setSaveIndicator(true);
    setTimeout(() => setSaveIndicator(false), 2000);
  };

  const handleStart = () => {
    if (!canEdit) return;
    onStart?.();
    Taro.showToast({ title: '已开始处理', icon: 'success' });
  };

  const handleAutoSave = (text: string) => {
    setResultText(text);
    if (step.status === 'in_progress' && canEdit) {
      onSaveResult?.(text, screenshots);
      showSavedIndicator();
    }
  };

  const handleUpload = () => {
    Taro.chooseImage({
      count: 3 - screenshots.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const newPaths = [...screenshots, ...res.tempFilePaths];
        setScreenshots(newPaths);
        if (step.status === 'in_progress') {
          onSaveResult?.(resultText, newPaths);
          showSavedIndicator();
        }
        Taro.showToast({ title: '图片已添加', icon: 'success' });
      }
    });
  };

  const handleRemoveScreenshot = (idx: number) => {
    Taro.showModal({
      title: '确认删除',
      content: '确定要删除这张截图吗？',
      success: (res) => {
        if (res.confirm) {
          const newPaths = screenshots.filter((_, i) => i !== idx);
          setScreenshots(newPaths);
          if (step.status === 'in_progress') {
            onSaveResult?.(resultText, newPaths);
            showSavedIndicator();
          }
        }
      }
    });
  };

  const handleComplete = () => {
    if (!canEdit) return;
    if (!resultText.trim()) {
      Taro.showToast({ title: '请填写处置结果', icon: 'none' });
      return;
    }
    onComplete?.(resultText, screenshots);
    setIsEditing(false);
    Taro.showToast({ title: '本步已完成', icon: 'success', duration: 1500 });
  };

  const handleSaveDraft = () => {
    onSaveResult?.(resultText, screenshots);
    showSavedIndicator();
    Taro.showToast({ title: '草稿已保存', icon: 'success' });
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
          <View className={styles.titleWithSaved}>
            <Text className={styles.name}>{step.name}</Text>
            {saveIndicator && <Text className={styles.savedTag}>✓ 已保存</Text>}
          </View>
          <View className={classnames(styles.statusTag, styles[statusClassMap[step.status]])}>
            <Text>
              {step.status === 'completed' ? '已完成' : step.status === 'in_progress' ? '进行中' : '待处理'}
            </Text>
          </View>
        </View>

        <Text className={styles.description}>{step.description}</Text>

        {(step.result || isEditing || step.status === 'in_progress') && (
          <View className={styles.resultBox}>
            <View className={styles.resultLabelRow}>
              <Text className={styles.resultLabel}>
                {isLastStep ? '回访记录' : '处置结果'}
              </Text>
              {step.status === 'in_progress' && !isEditing && resultText && (
                <Text className={styles.editHint}>点击下方"填写结果"继续编辑</Text>
              )}
            </View>
            {isEditing || step.status === 'in_progress' ? (
              <>
                <Textarea
                  className={styles.textarea}
                  value={resultText}
                  onInput={(e) => handleAutoSave(e.detail.value)}
                  placeholder={isLastStep
                    ? '请填写回访详情（客户反馈、处理结论、满意度等）...'
                    : '请填写本步骤的处置结果，系统将自动保存...'
                  }
                  maxlength={800}
                  autoHeight
                />
                {screenshots.length > 0 && (
                  <View className={styles.screenshotsGrid}>
                    {screenshots.map((path, idx) => (
                      <View key={idx} className={styles.screenshotItem}>
                        <Image
                          className={styles.screenshotImg}
                          src={path}
                          mode="aspectFill"
                          onClick={() => {
                            Taro.previewImage({
                              current: path,
                              urls: screenshots
                            });
                          }}
                        />
                        {canEdit && isEditing && (
                          <View
                            className={styles.removeBtn}
                            onClick={() => handleRemoveScreenshot(idx)}
                          >
                            <Text className={styles.removeText}>×</Text>
                          </View>
                        )}
                      </View>
                    ))}
                  </View>
                )}
              </>
            ) : (
              <>
                <Text className={styles.resultText}>{step.result}</Text>
                {step.screenshots && step.screenshots.length > 0 && (
                  <View className={styles.screenshotsGrid}>
                    {step.screenshots.map((path, idx) => (
                      <Image
                        key={idx}
                        className={styles.screenshotImg}
                        src={path}
                        mode="aspectFill"
                        onClick={() => {
                          Taro.previewImage({
                            current: path,
                            urls: step!.screenshots!
                          });
                        }}
                      />
                    ))}
                  </View>
                )}
              </>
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
                  上传截图 ({screenshots.length}/3)
                </Button>
              </>
            )}
            {isEditing && (
              <>
                <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={handleComplete}>
                  {isLastStep ? '完成回访' : '完成本步'}
                </Button>
                <Button className={classnames(styles.btn, styles.btnSecondary)} onClick={handleUpload}>
                  上传图片 ({screenshots.length}/3)
                </Button>
                <Button
                  className={classnames(styles.btn, styles.btnGhost)}
                  onClick={handleSaveDraft}
                >
                  保存草稿
                </Button>
                <Button
                  className={classnames(styles.btn, styles.btnGhost)}
                  onClick={() => {
                    setIsEditing(false);
                    setResultText(step.result || '');
                    setScreenshots(step.screenshots || []);
                  }}
                >
                  取消编辑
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
