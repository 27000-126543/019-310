import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import { useAppStore } from '@/store';
import TaskCard from '@/components/TaskCard';
import type { DisposalTask, TaskStatus } from '@/types';
import styles from './index.module.scss';

type TabType = 'all' | TaskStatus;

const tabs: { key: TabType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待处理' },
  { key: 'processing', label: '处理中' },
  { key: 'completed', label: '已完成' }
];

const TasksPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [refreshKey, setRefreshKey] = useState(0);

  const tasks = useAppStore(state => state.tasks);

  useDidShow(() => {
    setRefreshKey(k => k + 1);
    console.log('[TasksPage] useDidShow, tasks count:', tasks.length);
  });

  const counts = useMemo(() => {
    return {
      all: tasks.length,
      pending: tasks.filter(t => t.status === 'pending').length,
      processing: tasks.filter(t => t.status === 'processing').length,
      completed: tasks.filter(t => t.status === 'completed').length
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    let list = [...tasks];
    if (activeTab !== 'all') {
      list = list.filter(t => t.status === activeTab);
    }
    list.sort((a, b) => {
      const priority = { high: 0, medium: 1, low: 2 };
      if (priority[a.level] !== priority[b.level]) {
        return priority[a.level] - priority[b.level];
      }
      const statusPriority = { pending: 0, processing: 1, completed: 2 };
      if (statusPriority[a.status] !== statusPriority[b.status]) {
        return statusPriority[a.status] - statusPriority[b.status];
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return list;
  }, [activeTab, tasks, refreshKey]);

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

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.titleRow}>
          <Text className={styles.title}>处置清单</Text>
          {counts.pending > 0 && (
            <View className={styles.pendingDot}>
              <Text className={styles.pendingText}>{counts.pending} 项待办</Text>
            </View>
          )}
        </View>

        <View className={styles.summaryCards}>
          <View className={styles.summaryCard}>
            <Text className={styles.summaryNum}>{counts.all}</Text>
            <Text className={styles.summaryLabel}>任务总数</Text>
          </View>
          <View className={styles.summaryCard}>
            <Text className={styles.summaryNum}>{counts.pending + counts.processing}</Text>
            <Text className={styles.summaryLabel}>进行中</Text>
          </View>
          <View className={styles.summaryCard}>
            <Text className={styles.summaryNum}>{counts.completed}</Text>
            <Text className={styles.summaryLabel}>已完成</Text>
          </View>
        </View>
      </View>

      <View className={styles.tabBar}>
        {tabs.map(tab => (
          <View
            key={tab.key}
            className={classnames(styles.tabItem, activeTab === tab.key && styles.active)}
            onClick={() => setActiveTab(tab.key)}
          >
            <Text>
              {tab.label}
              {(tab.key === 'pending' || tab.key === 'processing') && counts[tab.key] > 0 && (
                <Text className={styles.tabBadge}>{counts[tab.key]}</Text>
              )}
            </Text>
          </View>
        ))}
      </View>

      <ScrollView scrollY className={styles.list}>
        {filteredTasks.length === 0 ? (
          <View className={styles.empty}>
            <Text className={styles.emptyIcon}>📋</Text>
            <Text className={styles.emptyText}>暂无任务</Text>
            <Text className={styles.emptySub}>去热词雷达发现潜在投诉风险</Text>
          </View>
        ) : (
          filteredTasks.map(task => (
            <TaskCard key={task.id} data={task as DisposalTask} />
          ))
        )}
      </ScrollView>
    </View>
  );
};

export default TasksPage;
