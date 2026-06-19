import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import RecordCard from '@/components/RecordCard';
import { recordsData } from '@/data/records';
import type { VisitRecord } from '@/types';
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

  const stats = useMemo(() => {
    const total = recordsData.length;
    const satisfied = recordsData.filter(r => r.status === 'satisfied').length;
    const partial = recordsData.filter(r => r.status === 'partially_satisfied').length;
    const unsatisfied = recordsData.filter(r => r.status === 'unsatisfied').length;
    const avgScore = total > 0
      ? (recordsData.reduce((sum, r) => sum + r.satisfaction, 0) / total).toFixed(1)
      : '0';
    const satisfactionRate = total > 0 ? Math.round((satisfied / total) * 100) : 0;
    return { total, satisfied, partial, unsatisfied, avgScore, satisfactionRate };
  }, []);

  const filteredRecords = useMemo(() => {
    if (filter === 'all') return recordsData;
    return recordsData.filter(r => r.status === filter);
  }, [filter]);

  const onRefresh = () => {
    Taro.showLoading({ title: '刷新中...' });
    setTimeout(() => {
      Taro.hideLoading();
      Taro.stopPullDownRefresh();
    }, 1000);
  };

  React.useEffect(() => {
    Taro.eventCenter.on('__taroPullDownRefresh', onRefresh);
    return () => {
      Taro.eventCenter.off('__taroPullDownRefresh', onRefresh);
    };
  }, []);

  const satisfiedPercent = stats.total > 0 ? (stats.satisfied / stats.total) * 100 : 0;
  const partialPercent = stats.total > 0 ? (stats.partial / stats.total) * 100 : 0;
  const unsatisfiedPercent = stats.total > 0 ? (stats.unsatisfied / stats.total) * 100 : 0;

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.titleRow}>
          <Text className={styles.title}>回访记录</Text>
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
          </View>
        ) : (
          filteredRecords.map(record => (
            <RecordCard key={record.id} data={record as VisitRecord} />
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default RecordsPage;
