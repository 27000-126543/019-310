import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, Button, Textarea } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { hotwordsData } from '@/data/hotwords';
import { useAppStore } from '@/store';
import type { HotWord, EscalationDepartment } from '@/types';
import { escalationDeptMap } from '@/types';
import AlertLevelTag from '@/components/AlertLevelTag';
import SourceTag from '@/components/SourceTag';
import { formatTime } from '@/utils';
import styles from './index.module.scss';

const DetailPage: React.FC = () => {
  const router = useRouter();
  const id = router.params.id || '1';

  const hotword = useMemo<HotWord | undefined>(() => {
    return hotwordsData.find(h => h.id === id);
  }, [id]);

  const { addTask, getEscalationByTaskId, escalations, tasks, requestEscalation } = useAppStore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');

  const [showEscalationHint, setShowEscalationHint] = useState(false);
  const [showEscalationForm, setShowEscalationForm] = useState(false);
  const [escalationDept, setEscalationDept] = useState<EscalationDepartment>('consumer_protection');
  const [escalationReason, setEscalationReason] = useState('');

  const hasExistingTask = useMemo(() => {
    if (!hotword) return false;
    return tasks.some(t => t.hotwordId === hotword.id);
  }, [tasks, hotword]);

  const existingTask = useMemo(() => {
    if (!hotword) return null;
    return tasks.find(t => t.hotwordId === hotword.id) || null;
  }, [tasks, hotword]);

  const existingEscalation = useMemo(() => {
    if (!existingTask) return null;
    return getEscalationByTaskId(existingTask.id);
  }, [getEscalationByTaskId, existingTask]);

  const handleCreateTask = useCallback(() => {
    if (!hotword) return;
    if (!customerName.trim()) {
      Taro.showToast({ title: '请填写客户姓名', icon: 'none' });
      return;
    }
    if (!customerPhone.trim()) {
      Taro.showToast({ title: '请填写客户电话', icon: 'none' });
      return;
    }
    if (!selectedBranch) {
      Taro.showToast({ title: '请选择涉及网点', icon: 'none' });
      return;
    }

    const newTask = addTask({
      hotwordId: hotword.id,
      hotword: hotword.keyword,
      level: hotword.level,
      branch: selectedBranch,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      status: 'pending',
      steps: [],
      deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      operator: '当前用户',
      description: hotword.summary,
      customerDemand: hotword.customerDemand,
      suggestedResponse: hotword.suggestedResponse,
      sourceHotword: hotword
    });

    setShowCreateModal(false);
    setCustomerName('');
    setCustomerPhone('');
    setSelectedBranch('');

    Taro.showToast({ title: '任务已创建', icon: 'success', duration: 1000 });

    setTimeout(() => {
      Taro.navigateTo({
        url: `/pages/task-detail/index?id=${newTask.id}`
      });
    }, 800);
  }, [hotword, customerName, customerPhone, selectedBranch, addTask]);

  const handleGoToTask = useCallback(() => {
    if (!existingTask) return;
    Taro.navigateTo({
      url: `/pages/task-detail/index?id=${existingTask.id}`
    });
  }, [existingTask]);

  const handleRequestEscalation = useCallback(() => {
    if (!existingTask) return;
    if (!escalationReason.trim()) {
      Taro.showToast({ title: '请填写升级原因', icon: 'none' });
      return;
    }
    try {
      requestEscalation(existingTask.id, escalationDept, escalationReason);
      setShowEscalationForm(false);
      setEscalationReason('');
      Taro.showToast({ title: '升级申请已提交', icon: 'success' });
    } catch (e) {
      Taro.showToast({ title: '提交失败', icon: 'none' });
    }
  }, [existingTask, escalationDept, escalationReason, requestEscalation]);

  if (!hotword) {
    return (
      <View className={styles.container}>
        <View style={{ padding: 100, textAlign: 'center' }}>
          <Text>未找到该热词信息</Text>
        </View>
      </View>
    );
  }

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.keywordRow}>
          <Text className={styles.keyword}>{hotword.keyword}</Text>
          <AlertLevelTag level={hotword.level} />
        </View>

        <View className={styles.countRow}>
          <Text className={styles.count}>{hotword.count}</Text>
          <Text className={styles.countLabel}>条提及 · 近24小时</Text>
          {hotword.trend === 'up' && (
            <View className={styles.trend}>
              <Text>↑ {hotword.growthRate}%</Text>
            </View>
          )}
        </View>

        <View className={styles.metaRow}>
          <View className={styles.sourceTag}>
            <Text className={styles.sourceLabel}>自有客服</Text>
            <Text className={styles.sourceCount}>{hotword.sources.service}</Text>
          </View>
          <View className={styles.sourceTag}>
            <Text className={styles.sourceLabel}>社交平台</Text>
            <Text className={styles.sourceCount}>{hotword.sources.social}</Text>
          </View>
          <View className={styles.sourceTag}>
            <Text className={styles.sourceLabel}>本地论坛</Text>
            <Text className={styles.sourceCount}>{hotword.sources.forum}</Text>
          </View>
        </View>
      </View>

      <View className={styles.content}>
        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <View className={styles.sectionTitleIcon} />
            <Text className={styles.sectionTitleText}>舆情摘要</Text>
          </View>
          <Text className={styles.summaryText}>{hotword.summary}</Text>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <View className={styles.sectionTitleIcon} />
            <Text className={styles.sectionTitleText}>基本信息</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>涉及网点</Text>
            <Text className={styles.infoValue}>{hotword.relatedBranches.join('、')}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>数据更新</Text>
            <Text className={styles.infoValue}>{formatTime(hotword.updatedAt)}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>扩散趋势</Text>
            <Text className={styles.infoValue}>
              {hotword.trend === 'up' ? '呈上升趋势' : hotword.trend === 'down' ? '呈下降趋势' : '保持稳定'}
              ，变化率 {hotword.growthRate}%
            </Text>
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <View className={styles.sectionTitleIcon} />
            <Text className={styles.sectionTitleText}>客户诉求</Text>
          </View>
          <Text className={styles.summaryText}>{hotword.customerDemand}</Text>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <View className={styles.sectionTitleIcon} />
            <Text className={styles.sectionTitleText}>建议回应口径</Text>
          </View>
          <View className={styles.responseBox}>
            <Text className={styles.responseText}>{hotword.suggestedResponse}</Text>
          </View>
        </View>

        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <View className={styles.sectionTitleIcon} />
            <Text className={styles.sectionTitleText}>原文摘要 ({hotword.originalPosts.length})</Text>
          </View>
          {hotword.originalPosts.map(post => (
            <View key={post.id} className={styles.postItem}>
              <View className={styles.postHeader}>
                <Text className={styles.postTitle}>{post.title}</Text>
                <SourceTag source={post.source} size="sm" />
              </View>
              <Text className={styles.postContent}>{post.content}</Text>
              <View className={styles.postMeta}>
                <Text>{post.branch}</Text>
                <Text>·</Text>
                <Text>{post.author}</Text>
                <Text>·</Text>
                <Text>{formatTime(post.time)}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.bottomBar}>
        {!hasExistingTask ? (
          <Button className={`${styles.btn} ${styles.btnSecondary}`} onClick={() => {
            setSelectedBranch(hotword.relatedBranches[0] || '';
            setShowCreateModal(true);
          }}>
            创建处置任务
          </Button>
        ) : (
          <Button className={`${styles.btn} ${styles.btnSecondary}`} onClick={handleGoToTask}>
          查看处置任务
          </Button>
        )}
        {hasExistingTask && !existingEscalation ? (
          <Button className={`${styles.btn} ${styles.btnDanger}`} onClick={() => setShowEscalationForm(true)}>
            升级处理
          </Button>
        ) : hasExistingTask && existingEscalation ? (
          <Button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleGoToTask}>
            查看升级状态
          </Button>
        ) : !hasExistingTask ? (
          <Button className={`${styles.btn} ${styles.btnDanger}`} onClick={() => setShowEscalationHint(true)}>
            升级处理
          </Button>
        ) : null}
      </View>

      {showCreateModal && (
        <View className={styles.modalMask}>
          <View className={styles.modalContent}>
            <Text className={styles.modalTitle}>创建处置任务</Text>
            <Text className={styles.modalSubtitle}>请填写任务基础信息</Text>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>
              涉及网点
              </Text>
              <View className={styles.deptOptions}>
                {hotword.relatedBranches.map((branch) => (
                  <View
                    key={branch}
                    className={`${styles.deptOption} ${selectedBranch === branch ? 'active' : ''}`}
                    onClick={() => setSelectedBranch(branch)}
                  >
                    <Text>{branch}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>客户姓名</Text>
              <input
                className={styles.formInput}
                placeholder="请输入客户姓名"
                value={customerName}
                onInput={(e) => setCustomerName(e.detail.value)}
                maxlength={20}
              />
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>联系电话</Text>
              <input
                className={styles.formInput}
                placeholder="请输入客户联系电话"
                value={customerPhone}
                onInput={(e) => setCustomerPhone(e.detail.value)}
                type="number"
                maxlength={11}
              />
            </View>

            <View className={styles.autoFillHint}>
              <Text className={styles.autoFillTitle}>以下信息将自动带入：</Text>
              <Text className={styles.autoFillItem}>• 热词：{hotword.keyword}</Text>
              <Text className={styles.autoFillItem}>• 客户诉求：{hotword.customerDemand.slice(0, 30)}...</Text>
              <Text className={styles.autoFillItem}>• 建议回应口径：{hotword.suggestedResponse.slice(0, 30)}...</Text>
            </View>

            <View className={styles.modalActions}>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnCancel}`}
                onClick={() => setShowCreateModal(false)}
              >
                取消
              </Button>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnConfirm}`}
                onClick={handleCreateTask}
              >
                创建任务
              </Button>
            </View>
          </View>
        </View>
      )}

      {showEscalationHint && (
        <View className={styles.modalMask}>
          <View className={styles.modalContent}>
            <Text className={styles.modalTitle}>申请升级处理</Text>
            <Text className={styles.modalSubtitle}>请先创建处置任务</Text>

            <View className={styles.tipBox}>
              <Text className={styles.tipText}>💡 请先为此热词创建处置任务，升级申请将关联到任务中进行跟踪</Text>
            </View>

            <View className={styles.modalActions}>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnCancel}`}
                onClick={() => setShowEscalationHint(false)}
              >
                取消
              </Button>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnConfirm}`}
                onClick={() => {
                  setShowEscalationHint(false);
                  setSelectedBranch(hotword.relatedBranches[0] || '');
                  setShowCreateModal(true);
                }}
              >
                去创建任务
              </Button>
            </View>
          </View>
        </View>
        )}

      {showEscalationForm && (
        <View className={styles.modalMask}>
          <View className={styles.modalContent}>
            <Text className={styles.modalTitle}>申请升级处理</Text>
            <Text className={styles.modalSubtitle}>选择升级部门并说明原因</Text>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>升级部门</Text>
              <View className={styles.deptOptions}>
                {Object.entries(escalationDeptMap).map(([key, name]) => (
                  <View
                    key={key}
                    className={`${styles.deptOption} ${escalationDept === key ? 'active' : ''}`}
                    onClick={() => setEscalationDept(key as EscalationDepartment)}
                  >
                    <Text>{name}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>升级原因</Text>
              <Textarea
                className={styles.formTextarea}
                placeholder="请说明升级原因及客户诉求要点"
                value={escalationReason}
                onInput={(e) => setEscalationReason(e.detail.value)}
                maxlength={200}
              />
            </View>

            <View className={styles.modalActions}>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnCancel}`}
                onClick={() => setShowEscalationForm(false)}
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

export default DetailPage;
