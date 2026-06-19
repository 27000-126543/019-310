import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, Button, Textarea } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import { useAppStore } from '@/store';
import RecordCard from '@/components/RecordCard';
import type { VisitRecord, FollowUpStatus } from '@/types';
import { formatDateTime } from '@/utils';
import styles from './index.module.scss';

type FilterType = 'all' | 'satisfied' | 'partially_satisfied' | 'unsatisfied' | 'pending_followup';

const filterOptions: { key: FilterType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'satisfied', label: '满意' },
  { key: 'partially_satisfied', label: '基本满意' },
  { key: 'unsatisfied', label: '不满意' },
  { key: 'pending_followup', label: '待跟进' }
];

const contactMethodMap: Record<string, string> = {
  phone: '电话',
  onsite: '上门',
  wechat: '微信',
  other: '其他'
};

const RecordsPage: React.FC = () => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedRecord, setSelectedRecord] = useState<VisitRecord | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [showFollowUpModal, setShowFollowUpModal] = useState(false);
  const [followUpContent, setFollowUpContent] = useState('');
  const [followUpMethod, setFollowUpMethod] = useState<'phone' | 'onsite' | 'wechat' | 'other'>('phone');
  const [activeFollowUpId, setActiveFollowUpId] = useState<string | null>(null);

  const [showCompleteFollowUpModal, setShowCompleteFollowUpModal] = useState(false);
  const [completeSatisfaction, setCompleteSatisfaction] = useState(4);
  const [completeResult, setCompleteResult] = useState('');
  const [completingFollowUpId, setCompletingFollowUpId] = useState<string | null>(null);

  const { records, addFollowUp, completeFollowUp } = useAppStore();

  useDidShow(() => {
    setRefreshKey(k => k + 1);
    console.log('[RecordsPage] useDidShow, records:', records.length);
  });

  const stats = useMemo(() => {
    const total = records.length;
    const satisfied = records.filter(r => r.status === 'satisfied').length;
    const partial = records.filter(r => r.status === 'partially_satisfied').length;
    const unsatisfied = records.filter(r => r.status === 'unsatisfied').length;
    const pendingFollowUp = records.filter(
      r => r.followUpStatus === 'pending' || (r.followUps && r.followUps.some(f => f.status === 'pending'))
    ).length;
    const avgScore = total > 0
      ? (records.reduce((sum, r) => sum + r.satisfaction, 0) / total).toFixed(1)
      : '0';
    const satisfactionRate = total > 0 ? Math.round((satisfied / total) * 100) : 0;
    return { total, satisfied, partial, unsatisfied, pendingFollowUp, avgScore, satisfactionRate };
  }, [records, refreshKey]);

  const filteredRecords = useMemo(() => {
    let list = records;
    switch (filter) {
      case 'satisfied':
        list = records.filter(r => r.status === 'satisfied');
        break;
      case 'partially_satisfied':
        list = records.filter(r => r.status === 'partially_satisfied');
        break;
      case 'unsatisfied':
        list = records.filter(r => r.status === 'unsatisfied');
        break;
      case 'pending_followup':
        list = records.filter(
          r => r.followUpStatus === 'pending' || (r.followUps && r.followUps.some(f => f.status === 'pending'))
        );
        break;
    }
    return [...list].sort((a, b) => new Date(b.visitTime).getTime() - new Date(a.visitTime).getTime());
  }, [filter, records, refreshKey]);

  const satisfiedPercent = stats.total > 0 ? (stats.satisfied / stats.total) * 100 : 0;
  const partialPercent = stats.total > 0 ? (stats.partial / stats.total) * 100 : 0;
  const unsatisfiedPercent = stats.total > 0 ? (stats.unsatisfied / stats.total) * 100 : 0;

  const handleViewDetail = (record: VisitRecord) => {
    setSelectedRecord(record);
  };

  const handleRefreshRecord = () => {
    if (selectedRecord) {
      const updated = records.find(r => r.id === selectedRecord.id);
      if (updated) setSelectedRecord(updated);
    }
  };

  const handleOpenAddFollowUp = (recordId: string) => {
    setActiveFollowUpId(recordId);
    setFollowUpContent('');
    setFollowUpMethod('phone');
    setShowFollowUpModal(true);
  };

  const handleSubmitFollowUp = () => {
    if (!activeFollowUpId || !followUpContent.trim()) {
      Taro.showToast({ title: '请填写跟进内容', icon: 'none' });
      return;
    }
    addFollowUp(activeFollowUpId, followUpContent, followUpMethod);
    setShowFollowUpModal(false);
    setFollowUpContent('');
    setActiveFollowUpId(null);
    handleRefreshRecord();
    Taro.showToast({ title: '已创建跟进事项', icon: 'success' });
  };

  const handleOpenCompleteFollowUp = (recordId: string, followUpId: string) => {
    setCompletingFollowUpId(followUpId);
    setActiveFollowUpId(recordId);
    setCompleteResult('');
    setCompleteSatisfaction(4);
    setShowCompleteFollowUpModal(true);
  };

  const handleSubmitCompleteFollowUp = () => {
    if (!activeFollowUpId || !completingFollowUpId) return;
    completeFollowUp(activeFollowUpId, completingFollowUpId, completeSatisfaction, completeResult);
    setShowCompleteFollowUpModal(false);
    setCompletingFollowUpId(null);
    setCompleteResult('');
    handleRefreshRecord();
    Taro.showToast({ title: '跟进已完成', icon: 'success' });
  };

  const pendingCountForRecord = (record: VisitRecord) => {
    return (record.followUps || []).filter(f => f.status === 'pending').length;
  };

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.titleRow}>
          <Text className={styles.title}>回访记录</Text>
          <View className={styles.warningBadges}>
            {stats.unsatisfied > 0 && (
              <View className={styles.warningBadge}>
                <Text className={styles.warningText}>{stats.unsatisfied} 不满意</Text>
              </View>
            )}
            {stats.pendingFollowUp > 0 && (
              <View className={styles.pendingBadge}>
                <Text className={styles.pendingText}>{stats.pendingFollowUp} 待跟进</Text>
              </View>
            )}
          </View>
        </View>

        <View className={styles.statsGrid}>
          <View className={styles.statItem}>
            <Text className={styles.statNum}>{stats.total}</Text>
            <Text className={styles.statLabel}>回访总数</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNum}>{stats.avgScore}</Text>
            <Text className={styles.statLabel}>平均评分</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNum}>{stats.satisfactionRate}%</Text>
            <Text className={styles.statLabel}>满意率</Text>
          </View>
        </View>

        <View className={styles.satisfactionBar}>
          <Text className={styles.satisfactionLabel}>满意度分布</Text>
          <View className={styles.satisfactionTrack}>
            <View
              className={classnames(styles.satisfactionFill, styles.satisfied)}
              style={{ width: `${satisfiedPercent}%` }}
            />
            <View
              className={classnames(styles.satisfactionFill, styles.partial)}
              style={{ width: `${partialPercent}%` }}
            />
            <View
              className={classnames(styles.satisfactionFill, styles.unsatisfied)}
              style={{ width: `${unsatisfiedPercent}%` }}
            />
          </View>
          <Text className={styles.satisfactionPercent}>{satisfiedPercent.toFixed(0)}%</Text>
        </View>
      </View>

      <ScrollView scrollX className={styles.filterScroll}>
        <View className={styles.filterBar}>
          {filterOptions.map(opt => (
            <Button
              key={opt.key}
              className={classnames(
                styles.filterBtn,
                filter === opt.key && styles.active,
                opt.key === 'pending_followup' && stats.pendingFollowUp > 0 && styles.hasBadge
              )}
              onClick={() => setFilter(opt.key)}
            >
              {opt.label}
              {opt.key === 'pending_followup' && stats.pendingFollowUp > 0 && (
                <View className={styles.filterNumBadge}>{stats.pendingFollowUp}</View>
              )}
            </Button>
          ))}
        </View>
      </ScrollView>

      <ScrollView scrollY className={styles.list}>
        {filteredRecords.length === 0 ? (
          <View className={styles.empty}>
            <Text className={styles.emptyIcon}>📝</Text>
            <Text className={styles.emptyText}>暂无回访记录</Text>
            <Text className={styles.emptySub}>完成处置任务后将自动生成回访记录</Text>
          </View>
        ) : (
          filteredRecords.map(record => (
            <View key={record.id}>
              <View onClick={() => handleViewDetail(record)}>
                <RecordCard data={record as VisitRecord} />
              </View>
              {pendingCountForRecord(record) > 0 && (
                <View className={styles.followUpHint} onClick={() => handleViewDetail(record)}>
                  <Text className={styles.followUpHintText}>
                    🔔 {pendingCountForRecord(record)} 项跟进待处理 →
                  </Text>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      {selectedRecord && (
        <View className={styles.modalMask}>
          <View className={styles.modalContent}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>回访详情</Text>
              <View className={styles.closeBtn} onClick={() => setSelectedRecord(null)}>
                <Text className={styles.closeText}>×</Text>
              </View>
            </View>

            <ScrollView scrollY className={styles.modalBody}>
              <View className={styles.detailSection}>
                <Text className={styles.detailLabel}>客户名称</Text>
                <Text className={styles.detailValue}>{selectedRecord.customerName}</Text>
              </View>

              <View className={styles.detailSection}>
                <Text className={styles.detailLabel}>涉及热词</Text>
                <Text className={styles.detailValue}>{selectedRecord.hotword}</Text>
              </View>

              <View className={styles.detailSection}>
                <Text className={styles.detailLabel}>所属网点</Text>
                <Text className={styles.detailValue}>{selectedRecord.branch}</Text>
              </View>

              <View className={styles.detailSection}>
                <Text className={styles.detailLabel}>回访时间</Text>
                <Text className={styles.detailValue}>{formatDateTime(selectedRecord.visitTime)}</Text>
              </View>

              <View className={styles.detailSection}>
                <Text className={styles.detailLabel}>处理人员</Text>
                <Text className={styles.detailValue}>{selectedRecord.operator}</Text>
              </View>

              <View className={styles.detailSection}>
                <Text className={styles.detailLabel}>满意度评分</Text>
                <View className={styles.detailStars}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Text
                      key={star}
                      className={`${styles.star} ${selectedRecord.satisfaction >= star ? 'active' : ''}`}
                    >
                      ★
                    </Text>
                  ))}
                  <Text className={styles.detailStarText}>{selectedRecord.satisfaction} 星</Text>
                </View>
              </View>

              <View className={styles.detailSection}>
                <Text className={styles.detailLabel}>处理结论</Text>
                <View className={styles.detailBox}>
                  <Text className={styles.detailBoxText}>{selectedRecord.conclusion || selectedRecord.result}</Text>
                </View>
              </View>

              {selectedRecord.stepsSummary && (
                <View className={styles.detailSection}>
                  <Text className={styles.detailLabel}>处置过程</Text>
                  <View className={styles.detailBox}>
                    <Text className={styles.detailBoxText}>{selectedRecord.stepsSummary}</Text>
                  </View>
                </View>
              )}

              <View className={styles.detailSection}>
                <View className={styles.detailSectionHeader}>
                  <Text className={styles.detailLabel}>跟进记录</Text>
                  {selectedRecord.status !== 'satisfied' && (
                    <Button
                      className={styles.addFollowUpBtn}
                      onClick={() => handleOpenAddFollowUp(selectedRecord.id)}
                    >
                      + 新增跟进
                    </Button>
                  )}
                </View>

                {(!selectedRecord.followUps || selectedRecord.followUps.length === 0) ? (
                  selectedRecord.status === 'satisfied' ? (
                    <View className={styles.noFollowUpBox}>
                      <Text className={styles.noFollowUpText}>客户满意，无需跟进</Text>
                    </View>
                  ) : (
                    <View className={styles.noFollowUpBox}>
                      <Text className={styles.noFollowUpText}>暂无跟进记录，点击上方按钮新增</Text>
                    </View>
                  )
                ) : (
                  <View className={styles.followUpList}>
                    {[...selectedRecord.followUps].reverse().map(fu => (
                      <View
                        key={fu.id}
                        className={classnames(
                          styles.followUpItem,
                          fu.status === 'completed' && styles.followUpDone
                        )}
                      >
                        <View className={styles.followUpHeader}>
                          <View className={classnames(
                            styles.followUpStatus,
                            fu.status === 'pending' ? 'pending' : 'done'
                          )}>
                            <Text>{fu.status === 'pending' ? '待跟进' : '已完成'}</Text>
                          </View>
                          {fu.contactMethod && (
                            <Text className={styles.followUpMethod}>
                              {contactMethodMap[fu.contactMethod] || fu.contactMethod}
                            </Text>
                          )}
                          <Text className={styles.followUpTime}>{formatDateTime(fu.time)}</Text>
                        </View>
                        <Text className={styles.followUpContent}>{fu.content}</Text>
                        {fu.resultSatisfaction && fu.status === 'completed' && (
                          <View className={styles.followUpResult}>
                            <Text className={styles.followUpResultLabel}>跟进后满意度：</Text>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Text
                                key={star}
                                className={`${styles.smallStar} ${fu.resultSatisfaction! >= star ? 'active' : ''}`}
                              >
                                ★
                              </Text>
                            ))}
                          </View>
                        )}
                        {fu.actualResult && fu.status === 'completed' && (
                          <View className={styles.followUpActualResult}>
                            <Text className={styles.followUpActualResultLabel}>实际沟通结果：</Text>
                            <Text className={styles.followUpActualResultText}>{fu.actualResult}</Text>
                          </View>
                        )}
                        <View className={styles.followUpFooter}>
                          <Text className={styles.followUpOperator}>处理人：{fu.operator}</Text>
                          {fu.status === 'pending' && (
                            <Button
                              className={styles.completeFollowUpBtn}
                              onClick={() => handleOpenCompleteFollowUp(selectedRecord.id, fu.id)}
                            >
                              完成跟进
                            </Button>
                          )}
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </ScrollView>

            <View className={styles.modalFooter}>
              <Button className={styles.modalConfirmBtn} onClick={() => setSelectedRecord(null)}>
                关闭
              </Button>
            </View>
          </View>
        </View>
      )}

      {showFollowUpModal && (
        <View className={styles.modalMask}>
          <View className={styles.modalContent}>
            <Text className={styles.modalTitle}>新增跟进事项</Text>
            <Text className={styles.modalSubtitle}>记录本次跟进计划</Text>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>联系方式</Text>
              <View className={styles.deptOptions}>
                {(['phone', 'onsite', 'wechat', 'other'] as const).map(method => (
                  <View
                    key={method}
                    className={`${styles.deptOption} ${followUpMethod === method ? 'active' : ''}`}
                    onClick={() => setFollowUpMethod(method)}
                  >
                    <Text>{contactMethodMap[method]}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>跟进内容 / 计划</Text>
              <View className={styles.textareaWrapper}>
                <Textarea
                  className={styles.formTextarea}
                  placeholder="请填写跟进内容，例如：3天后电话回访，确认问题解决情况..."
                  value={followUpContent}
                  onInput={(e) => setFollowUpContent(e.detail.value)}
                  maxlength={500}
                  autoHeight
                />
              </View>
            </View>

            <View className={styles.modalActions}>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnCancel}`}
                onClick={() => {
                  setShowFollowUpModal(false);
                  setFollowUpContent('');
                }}
              >
                取消
              </Button>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnConfirm}`}
                onClick={handleSubmitFollowUp}
              >
                创建跟进
              </Button>
            </View>
          </View>
        </View>
      )}

      {showCompleteFollowUpModal && (
        <View className={styles.modalMask}>
          <View className={styles.modalContent}>
            <Text className={styles.modalTitle}>完成跟进</Text>
            <Text className={styles.modalSubtitle}>记录跟进结果和客户满意度</Text>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>跟进后满意度</Text>
              <View className={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Text
                    key={star}
                    className={`${styles.star} ${completeSatisfaction >= star ? 'active' : ''}`}
                    onClick={() => setCompleteSatisfaction(star)}
                  >
                    ★
                  </Text>
                ))}
              </View>
              <Text className={styles.satisfactionText}>
                {completeSatisfaction === 5 ? '非常满意'
                  : completeSatisfaction === 4 ? '满意'
                  : completeSatisfaction === 3 ? '基本满意'
                  : completeSatisfaction === 2 ? '不太满意' : '不满意'}
              </Text>
            </View>

            <View className={styles.formGroup}>
              <Text className={styles.formLabel}>实际沟通结果</Text>
              <Textarea
                className={styles.formTextarea}
                placeholder="请填写实际联系客户的沟通内容和处理结果"
                value={completeResult}
                onInput={(e) => setCompleteResult(e.detail.value)}
                maxlength={300}
              />
            </View>

            <View className={styles.modalActions}>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnCancel}`}
                onClick={() => setShowCompleteFollowUpModal(false)}
              >
                取消
              </Button>
              <Button
                className={`${styles.modalBtn} ${styles.modalBtnConfirm}`}
                onClick={handleSubmitCompleteFollowUp}
              >
                确认完成
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default RecordsPage;
