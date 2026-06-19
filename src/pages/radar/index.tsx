import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import HotWordCard from '@/components/HotWordCard';
import { hotwordsData } from '@/data/hotwords';
import type { HotWord, AlertLevel, SourceType } from '@/types';
import styles from './index.module.scss';

type LevelFilter = 'all' | AlertLevel;
type SourceFilter = 'all' | SourceType;

const RadarPage: React.FC = () => {
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');

  const filteredData = useMemo(() => {
    return hotwordsData.filter(item => {
      if (levelFilter !== 'all' && item.level !== levelFilter) return false;
      if (sourceFilter !== 'all' && (item.sources[sourceFilter] || 0) === 0) return false;
      return true;
    });
  }, [levelFilter, sourceFilter]);

  const stats = useMemo(() => {
    const total = hotwordsData.reduce((sum, h) => sum + h.count, 0);
    const high = hotwordsData.filter(h => h.level === 'high').length;
    const medium = hotwordsData.filter(h => h.level === 'medium').length;
    const low = hotwordsData.filter(h => h.level === 'low').length;
    return { total, high, medium, low, keywordCount: hotwordsData.length };
  }, []);

  const onRefresh = () => {
    Taro.showLoading({ title: '刷新中...' });
    setTimeout(() => {
      Taro.hideLoading();
      Taro.stopPullDownRefresh();
      Taro.showToast({ title: '已更新', icon: 'success' });
    }, 1000);
  };

  React.useEffect(() => {
    Taro.eventCenter.on('__taroPullDownRefresh', onRefresh);
    return () => {
      Taro.eventCenter.off('__taroPullDownRefresh', onRefresh);
    };
  }, []);

  return (
    <View className={styles.container}>
      <View className={styles.header}>
        <View className={styles.topRow}>
          <Text className={styles.title}>热词雷达</Text>
          <Text className={styles.timeRange}>近24小时</Text>
        </View>

        <View className={styles.statsRow}>
          <View className={styles.statItem}>
            <Text className={styles.statNum}>{stats.total}</Text>
            <Text className={styles.statLabel}>总提及量</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNum}>{stats.keywordCount}</Text>
            <Text className={styles.statLabel}>热词数量</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statNum}>{stats.high}</Text>
            <Text className={styles.statLabel}>高风险词</Text>
          </View>
        </View>

        <View className={styles.alertSummary}>
          <View className={styles.alertTag}>
            <View className={classnames(styles.dot, styles.high)} />
            <Text>快速扩散 {stats.high}</Text>
          </View>
          <View className={styles.alertTag}>
            <View className={classnames(styles.dot, styles.medium)} />
            <Text>中等扩散 {stats.medium}</Text>
          </View>
          <View className={styles.alertTag}>
            <View className={classnames(styles.dot, styles.low)} />
            <Text>缓慢扩散 {stats.low}</Text>
          </View>
        </View>
      </View>

      <View className={styles.filterBar}>
        <ScrollView scrollX className={styles.filterScroll}>
          <Button
            className={classnames(styles.filterBtn, levelFilter === 'all' && styles.active)}
            onClick={() => setLevelFilter('all')}
          >
            全部等级
          </Button>
          <Button
            className={classnames(styles.filterBtn, levelFilter === 'high' && styles.active)}
            onClick={() => setLevelFilter('high')}
          >
            快速扩散
          </Button>
          <Button
            className={classnames(styles.filterBtn, levelFilter === 'medium' && styles.active)}
            onClick={() => setLevelFilter('medium')}
          >
            中等扩散
          </Button>
          <Button
            className={classnames(styles.filterBtn, levelFilter === 'low' && styles.active)}
            onClick={() => setLevelFilter('low')}
          >
            缓慢扩散
          </Button>
        </ScrollView>
      </View>

      <View className={styles.filterBar} style={{ borderTop: 'none' }}>
        <ScrollView scrollX className={styles.filterScroll}>
          <Button
            className={classnames(styles.filterBtn, sourceFilter === 'all' && styles.active)}
            onClick={() => setSourceFilter('all')}
          >
            全部来源
          </Button>
          <Button
            className={classnames(styles.filterBtn, sourceFilter === 'service' && styles.active)}
            onClick={() => setSourceFilter('service')}
          >
            自有客服
          </Button>
          <Button
            className={classnames(styles.filterBtn, sourceFilter === 'social' && styles.active)}
            onClick={() => setSourceFilter('social')}
          >
            社交平台
          </Button>
          <Button
            className={classnames(styles.filterBtn, sourceFilter === 'forum' && styles.active)}
            onClick={() => setSourceFilter('forum')}
          >
            本地论坛
          </Button>
        </ScrollView>
      </View>

      <View className={styles.list}>
        <View className={styles.sectionTitle}>
          <Text className={styles.sectionTitleText}>
            热词列表 {filteredData.length > 0 && `(${filteredData.length})`}
          </Text>
        </View>

        {filteredData.length === 0 ? (
          <View className={styles.empty}>
            <Text className={styles.emptyText}>暂无符合条件的热词</Text>
          </View>
        ) : (
          filteredData.map(item => (
            <HotWordCard key={item.id} data={item as HotWord} />
          ))
        )}
      </View>
    </View>
  );
};

export default RadarPage;
