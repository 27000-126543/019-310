import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, Button, Textarea } from '@tarojs/components';
import Taro, { useRouter, useDidShow } from '@tarojs/taro';
import { useAppStore } from '@/store';
import type { DisposalTask, EscalationDepartment, EscalationStatus, TimelineType, TimelineRole } from '@/types';
import { escalationDeptMap, escalationStatusMap, escalationStageOrder, statusTextMap, timelineRoles } from '@/types';
import AlertLevelTag from '@/components/AlertLevelTag';
import StepItem from '@/components/StepItem';
import CollaborationTimeline from '@/components/CollaborationTimeline';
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
  const {
    updateTaskStep,
    completeTaskStep,
    addRecordFromTask,
    requestEscalation,
    addTimelineItem,
    advanceEscalation
  } = useAppStore();

  const [showSatisfactionModal, setShowSatisfactionModal] = useState(false);
  const [pendingResult, setPendingResult] = useState('');
  const [pendingScreenshots, setPendingScreenshots] = useState<string[]>([]);
  const [satisfaction, setSatisfaction] = useState(5);

  const [showEscalationModal, setShowEscalationModal] = useState(false);
  const [escalationDept, setEscalationDept] = useState<EscalationDepartment>('consumer_protection');
  const [escalationReason, setEscalationReason] = useState('');

  const [showTimelineModal, setShowTimelineModal] = useState(false);
  const [timelineType, setTimelineType] = useState<TimelineType>('internal');
  const [timelineContent, setTimelineContent] = useState('');
  const [timelineRole, setTimelineRole] = useState<TimelineRole>('branch_manager');

  const [showEscalationStageModal, setShowEscalationStageModal] = useState(false);
  const [nextEscalationStage, setNextEscalationStage] = useState<EscalationStatus>('accepted');
  const [stageNote, setStageNote] = useState('');
  const [stageHandler, setStageHandler] = useState('');

  useDidShow(() => {
    console.log('[TaskDetail] useDidShow, taskId:', taskId);
  });

  const canEdit = useMemo(() => {
    return task && task.status !== 'completed';
  }, [task]);

  const availableNextStages = useMemo<EscalationStatus[]>(() => {
    if (!escalation) return [];
    if (escalation.status === 'resolved' || escalation.status === 'rejected') return [];
    const currentIdx = escalationStageOrder.indexOf(escalation.status);
    if (currentIdx === -1) return escalationStageOrder.slice(0, -1);
    return escalationStageOrder.slice(currentIdx + 1);
  }, [escalation]);

  const handleStepStart = (stepId: string) => {
    if (!task) return;
    updateTaskStep(task.id, stepId, {
      status: 'in_progress',
      operator: '当前用户'
    });
    addTimelineItem(task.id, 'system', `处置步骤【${task.steps.find(s => s.id === stepId)?.name}】已开始处理`);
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
          if (task) {
            addTimelineItem(task.id, 'system', '已发起客户电话联系');
          }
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

  const handleAddTimeline = () => {
    if (!timelineContent.trim()) {
      Taro.showToast({ title: '请输入内容', icon: 'none' });
      return;
    }
    if (!task) return;
    const roleLabel = timelineRoles.find(r => r.value === timelineRole)?.label || '其他';
    addTimelineItem(task.id, timelineType, timelineContent, '当前用户', roleLabel);
    setShowTimelineModal(false);
    setTimelineContent('');
    Taro.showToast({ title: '已添加', icon: 'success' });
  };

  const handleOpenAddInternal = () => {
    setTimelineType('internal');
    setShowTimelineModal(true);
  };

  const handleOpenAddScript = () => {
    setTimelineType('customer_script');
    setShowTimelineModal(true);
  };

  const handleOpenAdvanceStage = () => {
    if (availableNextStages.length > 0) {
      setNextEscalationStage(availableNextStages[0]);
    }
    setStageHandler(escalation?.handler === '待分配' ? '' : (escalation?.handler || ''));
    setStageNote('');
    setShowEscalationStageModal(true);
  };

  const handleAdvanceStage = () => {
    if (!escalation) return;
    advanceEscalation(escalation.id, nextEscalationStage, stageNote || undefined, stageHandler || undefined);
    setShowEscalationStageModal(false);
    setStageNote('');
    Taro.showToast({ title: `已更新为：${escalationStatusMap[nextEscalationStage]}`, icon: 'success' });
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
          <Text>{statusTextMap[task.status as any]}</Text>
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
              {availableNextStages.length > 0 && (
                <Button className={styles.stageAdvanceBtn} onClick={handleOpenAdvanceStage}>
                  更新状态
                </Button>
              )}
            </View>
            <View className={styles.escalationBox}>
              <View className={styles.escalationHeader}>
                <Text className={styles.escalationTitle}>⚠ 已升级处理</Text>
                <View className={`${styles.escalationStatus} ${escalation.status}`}>
                  <Text>{escalationStatusMap[escalation.status]}</Text>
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
                <Text className={styles.escalationLabel}>处理人</Text>
                <Text className={styles.escalationValue}>{escalation.handler}</Text>
              </View>
              {escalation.latestFeedback && (
                <View className={styles.escalationRow}>
                  <Text className={styles.escalationLabel}>最新反馈</Text>
                  <Text className={styles.escalationValue}>{escalation.latestFeedback}</Text>
                </View>
              )}

              <View className={styles.stagesTimeline}>
                <Text className={styles.stagesTitle}>流转时间线</Text>
                {escalation.stages.map((stage, idx) => (
                  <View key={stage.id} className={styles.stageItem}>
                    <View className={styles.stageDotRow}>
                      <View className={styles.stageDot} />
                      <Text className={styles.stageName}>{stage.stageName}</Text>
                      <Text className={styles.stageTime}>{formatDateTime(stage.time)}</Text>
                    </View>
                    {stage.operator && (
                      <Text className={styles.stageMeta}>处理人：{stage.operator}</Text>
                    )}
                    {stage.note && (
                      <View className={styles.stageNoteBox}>
                        <Text className={styles.stageNote}>{stage.note}</Text>
                      </View>
                    )}
                    {idx < escalation.stages.length - 1 && (
                      <View className={styles.stageLine} />
                    )}
                  </View>
                ))}
              </View>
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

        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <View className={styles.sectionTitleIcon} />
            <Text className={styles.sectionTitleText}>协同跟踪</Text>
          </View>
          <CollaborationTimeline
            items={task.timeline || []}
            canEdit={!!canEdit}
            onAddInternal={handleOpenAddInternal}
            onAddScript={handleOpenAddScript}
          />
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
          <View className={`${styles.btn} ${styles.btnSaved}`}>
            <Text>已自动保存</Text>
          </View>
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

      {showTimelineModal && (
        <View className={styles.modalMask}>
          <View className={styles.modalContent}>
            <Text className={styles.modalTitle}>
              {timelineType === 'internal' ? '添加内部备注' : '添加客户话术'}
            </Text>
            <Text className={styles.modalSubtitle}>
              {timelineType === 'internal'
                ? '仅内部可见，不会对客户展示'
                : '可直接用于和客户沟通的标准话术'
              }
            </Text>

            <View className={styles.formGroup}>
              <View className={styles.timelineTypeHint}>
                <Text className={styles.hintIcon}>
                  {timelineType === 'internal' ? '🔒' : '💬'}
                </Text>
                <Text className={styles.hintText}>
                  {timelineType === 'internal' ? '内部备注' : '客户话术'}
                </Text>
              </View>
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>发送角色</Text>
              <View className={styles.roleOptions}>
                {timelineRoles.map(role => (
                  <View
                    key={role.value}
                    className={`${styles.roleOption} ${timelineRole === role.value ? 'active' : ''}`}
                    onClick={() => setTimelineRole(role.value)}
                  >
                    <Text>{role.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View className={styles.formGroup}>
              <View className={styles.textareaWrapper}>
                <Textarea
                  className={styles.formTextarea}
                  placeholder={timelineType === 'internal'
                    ? '例如：已联系分行法务部门核实，建议先向客户致歉...'
                    : '例如：您好，关于您反馈的问题，我们已安排专人跟进处理...'
                  }
                  value={timelineContent}
                  onInput={(e) => setTimelineContent(e.detail.value)}
                  maxlength={500}
                  autoHeight
                />
              </View>
            </View>

            <View className={styles.modalActions}>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnCancel}`}
                onClick={() => {
                  setShowTimelineModal(false);
                  setTimelineContent('');
                }}
              >
                取消
              </Button>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnConfirm}`}
                onClick={handleAddTimeline}
              >
                添加
              </Button>
            </View>
          </View>
        </View>
      )}

      {showEscalationStageModal && escalation && (
        <View className={styles.modalMask}>
          <View className={styles.modalContent}>
            <Text className={styles.modalTitle}>更新升级状态</Text>
            <Text className={styles.modalSubtitle}>
              当前：{escalationStatusMap[escalation.status]}
            </Text>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>下一阶段</Text>
              <View className={styles.deptOptions}>
                {availableNextStages.map((st) => (
                  <View
                    key={st}
                    className={`${styles.deptOption} ${nextEscalationStage === st ? 'active' : ''}`}
                    onClick={() => setNextEscalationStage(st)}
                  >
                    <Text>{escalationStatusMap[st]}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>处理人（可选）</Text>
              <input
                className={styles.formInput}
                placeholder="请填写处理人姓名"
                value={stageHandler}
                onInput={(e) => setStageHandler(e.detail.value)}
                maxlength={20}
              />
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>处理意见 / 备注</Text>
              <View className={styles.textareaWrapper}>
                <textarea
                  className={styles.formTextarea}
                  placeholder="请填写处理意见或反馈内容..."
                  value={stageNote}
                  onInput={(e) => setStageNote(e.detail.value)}
                  maxlength={300}
                />
              </View>
            </View>

            <View className={styles.modalActions}>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnCancel}`}
                onClick={() => setShowEscalationStageModal(false)}
              >
                取消
              </Button>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnConfirm}`}
                onClick={handleAdvanceStage}
              >
                确认更新
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default TaskDetailPage;
