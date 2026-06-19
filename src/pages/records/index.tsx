import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import { useAppStore } from '@/store';
import RecordCard from '@/components/RecordCard';
import type { VisitRecord } from '@/types';
import { formatDateTime } from '@/utils';
import styles from './index.module.scss';

type FilterType = 'all' | 'satisfied' | 'partially_satisfied' | 'unsatisfied';

const filterOptions: { key: FilterType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'satisfied', label: '满意' },
  { key: 'partially_satisfied', label: '基本满意' },
  { key: 'unsatisfied', label: '不满意' }
];

const RecordsPage: React.FC = () => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedRecord, setSelectedRecord] = useState<VisitRecord | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const records = useAppStore(state => state.records);

  useDidShow(() => {
    setRefreshKey(k => k + 1);
    console.log('[RecordsPage] useDidShow, records count:', records.length);
  });

  const stats = useMemo(() => {
    const total = records.length;
    const satisfied = records.filter(r => r.status === 'satisfied').length;
    const partial = records.filter(r => r.status === 'partially_satisfied').length;
    const unsatisfied = records.filter(r => r.status === 'unsatisfied').length;
    const avgScore = total > 0
      ? (records.reduce((sum, r) => sum + r.satisfaction, 0) / total).toFixed(1)
      : '0';
    const satisfactionRate = total > 0 ? Math.round((satisfied / total) * 100) : 0;
    return { total, satisfied, partial, unsatisfied, avgScore, satisfactionRate };
  }, [records, refreshKey]);

  const filteredRecords = useMemo(() => {
    let list = records;
    if (filter !== 'all') {
      list = records.filter(r => r.status === filter);
    }
    return [...list].sort((a, b) => new Date(b.visitTime).getTime() - new Date(a.visitTime).getTime());
  }, [filter, records, refreshKey]);

  const onRefresh = useCallback(() => {
    Taro.showLoading({ title: '刷新中...' });
    setTimeout(() => {
      Taro.hideLoading();
      Taro.stopPullDownRefresh();
      setRefreshKey(k => k + 1);
    }, 800);
  }, []);

  React.useEffect(() => {
    Taro.eventCenter.on('__taroPullDownRefresh', onRefresh);
    return () => {
      Taro.eventCenter.off('__taroPullDownRefresh', onRefresh);
    };
  }, [onRefresh]);

  const satisfiedPercent = stats.total > 0 ? (stats.satisfied / stats.total) * 100 : 0;
  const partialPercent = stats.total > 0 ? (stats.partial / stats.total) * 100 : 0;
  const unsatisfiedPercent = stats.total > 0 ? (stats.unsatisfied / stats.total) * 100 : 0;

  const handleViewDetail = (record: VisitRecord) => {
    setSelectedRecord(record);
  };

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.titleRow}>
          <Text className={styles.title}>回访记录</Text>
          {stats.unsatisfied > 0 && (
            <View className={styles.warningBadge}>
              <Text className={styles.warningText}>{stats.unsatisfied} 项不满意需跟进</Text>
            </View>
          )}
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

      <View className={styles.filterBar}>
        {filterOptions.map(opt => (
          <Button
            key={opt.key}
            className={classnames(styles.filterBtn, filter === opt.key && styles.active)}
            onClick={() => setFilter(opt.key)}
          >
            {opt.label}
          </Button>
        ))}
      </View>

      <ScrollView scrollY className={styles.list}>
        {filteredRecords.length === 0 ? (
          <View className={styles.empty}>
            <Text className={styles.emptyIcon}>📝</Text>
            <Text className={styles.emptyText}>暂无回访记录</Text>
            <Text className={styles.emptySub}>完成处置任务后将自动生成回访记录</Text>
          </View>
        ) : (
          filteredRecords.map(record => (
            <View key={record.id} onClick={() => handleViewDetail(record)}>
              <RecordCard data={record as VisitRecord} />
            </View>
          ))
        )}
      </ScrollView>

      {selectedRecord && (
        <View className={styles.modalMask}>
          <View className={styles.modalContent}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>回访详情</Text>
              <View
                className={styles.closeBtn}
                onClick={() => setSelectedRecord(null)}
              >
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
                  <Text className={styles.detailStarText}>
                    {selectedRecord.satisfaction} 星
                  </Text>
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

              {selectedRecord.followUp && (
                <View className={styles.detailSection}>
                  <Text className={styles.detailLabel}>后续跟进</Text>
                  <View className={styles.detailBox}>
                    <Text className={styles.detailBoxText}>{selectedRecord.followUp}</Text>
                  </View>
                </View>
              )}
            </ScrollView>

            <View className={styles.modalFooter}>
              <Button
                className={styles.modalConfirmBtn}
                onClick={() => setSelectedRecord(null)}
              >
                关闭
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default RecordsPage;
