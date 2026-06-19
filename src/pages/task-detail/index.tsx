import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro, { useRouter, useDidShow } from '@tarojs/taro';
import { useAppStore } from '@/store';
import type { DisposalTask, TaskStatus, EscalationDepartment } from '@/types';
import { escalationDeptMap, statusTextMap } from '@/types';
import AlertLevelTag from '@/components/AlertLevelTag';
import StepItem from '@/components/StepItem';
import { formatDateTime } from '@/utils';
import styles from './index.module.scss';

const TaskDetailPage: React.FC = () => {
  const router = useRouter();
  const taskId = router.params.id || '';

  const task = useAppStore(useCallback(state => state.getTaskById(taskId), [taskId]));
  const escalation = useAppStore(useCallback(
    state => state.getEscalationByTaskId(taskId),
    [taskId]
  ));
  const { updateTaskStep, completeTaskStep, addRecordFromTask, requestEscalation } = useAppStore();

  const [showSatisfactionModal, setShowSatisfactionModal] = useState(false);
  const [pendingResult, setPendingResult] = useState('');
  const [pendingScreenshots, setPendingScreenshots] = useState<string[]>([]);
  const [satisfaction, setSatisfaction] = useState(5);
  const [showEscalationModal, setShowEscalationModal] = useState(false);
  const [escalationDept, setEscalationDept] = useState<EscalationDepartment>('consumer_protection');
  const [escalationReason, setEscalationReason] = useState('');

  useDidShow(() => {
    console.log('[TaskDetail] useDidShow, re-fetching task:', taskId);
  });

  const canEdit = useMemo(() => {
    return task && task.status !== 'completed';
  }, [task]);

  const handleStepStart = (stepId: string) => {
    if (!task) return;
    updateTaskStep(task.id, stepId, {
      status: 'in_progress',
      operator: '当前用户'
    });
  };

  const handleStepSaveResult = (stepId: string, result: string, screenshots: string[]) => {
    if (!task) return;
    updateTaskStep(task.id, stepId, {
      result,
      screenshots
    });
  };

  const handleStepComplete = (stepId: string, result: string, screenshots: string[], isLast: boolean) => {
    if (!task) return;

    if (isLast) {
      setPendingResult(result);
      setPendingScreenshots(screenshots);
      setShowSatisfactionModal(true);
    } else {
      completeTaskStep(task.id, stepId, result, screenshots);
    }
  };

  const handleConfirmSatisfaction = () => {
    if (!task) return;

    const lastStep = task.steps[task.steps.length - 1];
    if (lastStep) {
      completeTaskStep(task.id, lastStep.id, pendingResult, pendingScreenshots);
    }

    const record = addRecordFromTask(task.id, satisfaction, pendingResult);

    setShowSatisfactionModal(false);
    setPendingResult('');
    setPendingScreenshots([]);

    if (record) {
      Taro.showModal({
        title: '回访完成',
        content: `满意度 ${satisfaction} 星，回访记录已自动生成，是否查看？`,
        confirmText: '去查看',
        cancelText: '留在本页',
        success: (res) => {
          if (res.confirm) {
            Taro.switchTab({ url: '/pages/records/index' });
          }
        }
      });
    }
  };

  const handleCallCustomer = () => {
    Taro.showModal({
      title: '联系客户',
      content: `确定拨打客户电话 ${task?.customerPhone} 吗？`,
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '正在拨打...', icon: 'none' });
        }
      }
    });
  };

  const handleRequestEscalation = () => {
    if (!task) return;
    if (!escalationReason.trim()) {
      Taro.showToast({ title: '请填写升级原因', icon: 'none' });
      return;
    }
    try {
      requestEscalation(task.id, escalationDept, escalationReason);
      setShowEscalationModal(false);
      setEscalationReason('');
      Taro.showToast({ title: '升级申请已提交', icon: 'success' });
    } catch (e) {
      Taro.showToast({ title: '提交失败，请重试', icon: 'none' });
    }
  };

  if (!task) {
    return (
      <View className={styles.container}>
        <View style={{ padding: 100, textAlign: 'center' }}>
          <Text>未找到该任务信息</Text>
        </View>
      </View>
    );
  }

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.titleRow}>
          <Text className={styles.title}>{task.hotword}</Text>
          <AlertLevelTag level={task.level} />
        </View>

        <View className={styles.statusTag}>
          <Text>{statusTextMap[task.status as TaskStatus]}</Text>
        </View>

        <View className={styles.customerInfo}>
          <Text className={styles.customerItem}>👤 {task.customerName}</Text>
          <Text className={styles.customerItem}>📞 {task.customerPhone}</Text>
          <Text className={styles.customerItem}>🏢 {task.branch}</Text>
        </View>

        <View className={styles.metaInfo}>
          <Text>负责人：{task.operator}</Text>
          <Text>创建：{formatDateTime(task.createdAt)}</Text>
          <Text>截止：{formatDateTime(task.deadline)}</Text>
        </View>
      </View>

      <View className={styles.content}>
        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <View className={styles.sectionTitleIcon} />
            <Text className={styles.sectionTitleText}>投诉描述</Text>
          </View>
          <Text className={styles.descText}>{task.description}</Text>
        </View>

        {task.customerDemand && (
          <View className={styles.section}>
            <View className={styles.sectionTitle}>
              <View className={styles.sectionTitleIcon} />
              <Text className={styles.sectionTitleText}>客户诉求</Text>
            </View>
            <View className={styles.demandBox}>
              <Text className={styles.demandText}>{task.customerDemand}</Text>
            </View>
          </View>
        )}

        {task.suggestedResponse && (
          <View className={styles.section}>
            <View className={styles.sectionTitle}>
              <View className={styles.sectionTitleIcon} />
              <Text className={styles.sectionTitleText}>建议回应口径</Text>
            </View>
            <View className={styles.suggestBox}>
              <Text className={styles.suggestText}>{task.suggestedResponse}</Text>
            </View>
          </View>
        )}

        {task.escalation?.escalated && escalation && (
          <View className={styles.section}>
            <View className={styles.sectionTitle}>
              <View className={styles.sectionTitleIcon} />
              <Text className={styles.sectionTitleText}>升级流转</Text>
            </View>
            <View className={styles.escalationBox}>
              <View className={styles.escalationHeader}>
                <Text className={styles.escalationTitle}>⚠ 已升级处理</Text>
                <View className={`${styles.escalationStatus} ${escalation.status}`}>
                  <Text>{escalation.status === 'pending' ? '待处理'
                        : escalation.status === 'processing' ? '处理中'
                        : escalation.status === 'resolved' ? '已解决' : '已驳回'}</Text>
                </View>
              </View>
              <View className={styles.escalationRow}>
                <Text className={styles.escalationLabel}>升级部门</Text>
                <Text className={styles.escalationValue}>{escalation.departmentName}</Text>
              </View>
              <View className={styles.escalationRow}>
                <Text className={styles.escalationLabel}>升级原因</Text>
                <Text className={styles.escalationValue}>{escalation.reason}</Text>
              </View>
              <View className={styles.escalationRow}>
                <Text className={styles.escalationLabel}>申请时间</Text>
                <Text className={styles.escalationValue}>{formatDateTime(escalation.requestTime)}</Text>
              </View>
              {escalation.responseNote && (
                <View className={styles.escalationRow}>
                  <Text className={styles.escalationLabel}>处理备注</Text>
                  <Text className={styles.escalationValue}>{escalation.responseNote}</Text>
                </View>
              )}
              {escalation.handler && (
                <View className={styles.escalationRow}>
                  <Text className={styles.escalationLabel}>处理人</Text>
                  <Text className={styles.escalationValue}>{escalation.handler}</Text>
                </View>
              )}
            </View>
          </View>
        )}

        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <View className={styles.sectionTitleIcon} />
            <Text className={styles.sectionTitleText}>处置步骤</Text>
          </View>
          <View className={styles.stepsList}>
            {task.steps.map((step, index) => (
              <StepItem
                key={step.id}
                step={step}
                index={index}
                isLast={index === task.steps.length - 1}
                isLastStep={index === task.steps.length - 1}
                canEdit={!!canEdit}
                onStart={() => handleStepStart(step.id)}
                onSaveResult={(result, screenshots) => handleStepSaveResult(step.id, result, screenshots)}
                onComplete={(result, screenshots) => handleStepComplete(
                  step.id,
                  result,
                  screenshots,
                  index === task.steps.length - 1
                )}
              />
            ))}
          </View>
        </View>
      </View>

      <View className={styles.bottomBar}>
        {!task.escalation?.escalated && canEdit && (
          <Button className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => setShowEscalationModal(true)}>
            申请升级
          </Button>
        )}
        <Button className={`${styles.btn} ${styles.btnSecondary}`} onClick={handleCallCustomer}>
          联系客户
        </Button>
        {canEdit && (
          <Button className={`${styles.btn} ${styles.btnPrimary}`}>
            已自动保存
          </Button>
        )}
      </View>

      {showSatisfactionModal && (
        <View className={styles.modalMask}>
          <View className={styles.modalContent}>
            <Text className={styles.modalTitle}>完成回访</Text>
            <Text className={styles.modalSubtitle}>请为本次服务评分</Text>

            <View className={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Text
                  key={star}
                  className={`${styles.star} ${satisfaction >= star ? 'active' : ''}`}
                  onClick={() => setSatisfaction(star)}
                >
                  ★
                </Text>
              ))}
            </View>
            <Text className={styles.satisfactionText}>
              {satisfaction === 5 ? '非常满意'
                : satisfaction === 4 ? '满意'
                : satisfaction === 3 ? '基本满意'
                : satisfaction === 2 ? '不太满意' : '不满意'}
            </Text>

            <View className={styles.modalActions}>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnCancel}`}
                onClick={() => setShowSatisfactionModal(false)}
              >
                取消
              </Button>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnConfirm}`}
                onClick={handleConfirmSatisfaction}
              >
                确认完成
              </Button>
            </View>
          </View>
        </View>
      )}

      {showEscalationModal && (
        <View className={styles.modalMask}>
          <View className={styles.modalContent}>
            <Text className={styles.modalTitle}>申请升级</Text>
            <Text className={styles.modalSubtitle}>选择升级部门并填写原因</Text>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>升级部门</Text>
              <View className={styles.deptOptions}>
                {(['consumer_protection', 'brand_pr', 'branch_office'] as EscalationDepartment[]).map((dept) => (
                  <View
                    key={dept}
                    className={`${styles.deptOption} ${escalationDept === dept ? 'active' : ''}`}
                    onClick={() => setEscalationDept(dept)}
                  >
                    <Text>{escalationDeptMap[dept]}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>升级原因</Text>
              <View className={styles.textareaWrapper}>
                <textarea
                  className={styles.formTextarea}
                  placeholder="请简要说明需要升级处理的原因..."
                  value={escalationReason}
                  onInput={(e) => setEscalationReason(e.detail.value)}
                  maxlength={300}
                />
              </View>
            </View>

            <View className={styles.modalActions}>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnCancel}`}
                onClick={() => {
                  setShowEscalationModal(false);
                  setEscalationReason('');
                }}
              >
                取消
              </Button>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnConfirm}`}
                onClick={handleRequestEscalation}
              >
                提交申请
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default TaskDetailPage;
