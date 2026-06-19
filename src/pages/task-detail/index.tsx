import React, { useState, useMemo } from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { tasksData } from '@/data/tasks';
import type { DisposalTask, TaskStep, TaskStatus } from '@/types';
import AlertLevelTag from '@/components/AlertLevelTag';
import StepItem from '@/components/StepItem';
import { formatDateTime } from '@/utils';
import styles from './index.module.scss';

const statusTextMap: Record<TaskStatus, string> = {
  pending: '待处理',
  processing: '处理中',
  completed: '已完成'
};

const TaskDetailPage: React.FC = () => {
  const router = useRouter();
  const id = router.params.id || 't1';

  const [task, setTask] = useState<DisposalTask | undefined>(() => {
    return tasksData.find(t => t.id === id);
  });

  const canEdit = useMemo(() => {
    return task && task.status !== 'completed';
  }, [task]);

  const handleStepUpdate = (updatedStep: TaskStep) => {
    if (!task) return;
    const newSteps = task.steps.map(s => (s.id === updatedStep.id ? updatedStep : s));
    const allCompleted = newSteps.every(s => s.status === 'completed');
    const anyInProgress = newSteps.some(s => s.status === 'in_progress');
    const newStatus: TaskStatus = allCompleted
      ? 'completed'
      : anyInProgress
      ? 'processing'
      : task.status;

    setTask({
      ...task,
      steps: newSteps,
      status: newStatus
    });

    if (allCompleted) {
      setTimeout(() => {
        Taro.showModal({
          title: '任务完成',
          content: '所有处置步骤已完成，是否提交回访记录？',
          confirmText: '去回访',
          success: (res) => {
            if (res.confirm) {
              Taro.switchTab({ url: '/pages/records/index' });
            }
          }
        });
      }, 500);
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

  const handleEscalate = () => {
    Taro.showActionSheet({
      itemList: ['升级至品牌公关部', '升级至消保部门', '升级至分行办公室'],
      success: (res) => {
        const departments = ['品牌公关部', '消保部门', '分行办公室'];
        Taro.showModal({
          title: '升级确认',
          content: `确定将此任务升级至${departments[res.tapIndex]}吗？`,
          success: (modalRes) => {
            if (modalRes.confirm && task) {
              setTask({
                ...task,
                escalation: {
                  escalated: true,
                  department: departments[res.tapIndex],
                  reason: '网点申请升级处理',
                  time: new Date().toISOString()
                }
              });
              Taro.showToast({ title: '已提交升级申请', icon: 'success' });
            }
          }
        });
      }
    });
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
          <Text>{statusTextMap[task.status]}</Text>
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

        {task.escalation?.escalated && (
          <View className={styles.section}>
            <View className={styles.sectionTitle}>
              <View className={styles.sectionTitleIcon} />
              <Text className={styles.sectionTitleText}>升级信息</Text>
            </View>
            <View className={styles.escalationBox}>
              <Text className={styles.escalationTitle}>⚠ 已升级处理</Text>
              <View className={styles.escalationRow}>
                <Text className={styles.escalationLabel}>升级部门</Text>
                <Text className={styles.escalationValue}>{task.escalation.department}</Text>
              </View>
              <View className={styles.escalationRow}>
                <Text className={styles.escalationLabel}>升级原因</Text>
                <Text className={styles.escalationValue}>{task.escalation.reason}</Text>
              </View>
              <View className={styles.escalationRow}>
                <Text className={styles.escalationLabel}>升级时间</Text>
                <Text className={styles.escalationValue}>
                  {task.escalation.time ? formatDateTime(task.escalation.time) : '-'}
                </Text>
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
                canEdit={!!canEdit}
                onUpdate={handleStepUpdate}
              />
            ))}
          </View>
        </View>
      </View>

      <View className={styles.bottomBar}>
        {!task.escalation?.escalated && canEdit && (
          <Button className={`${styles.btn} ${styles.btnSecondary}`} onClick={handleEscalate}>
            申请升级
          </Button>
        )}
        <Button className={`${styles.btn} ${styles.btnSecondary}`} onClick={handleCallCustomer}>
          联系客户
        </Button>
        {canEdit && (
          <Button className={`${styles.btn} ${styles.btnPrimary}`}>
            保存进度
          </Button>
        )}
      </View>
    </View>
  );
};

export default TaskDetailPage;
