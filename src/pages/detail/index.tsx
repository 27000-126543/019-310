import React, { useState, useMemo } from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { hotwordsData } from '@/data/hotwords';
import type { HotWord } from '@/types';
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

  const [escalated, setEscalated] = useState(false);

  const handleCreateTask = () => {
    Taro.showModal({
      title: '创建处置任务',
      content: `确定为「${hotword?.keyword}」创建处置任务吗？`,
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '任务已创建', icon: 'success' });
          setTimeout(() => {
            Taro.switchTab({ url: '/pages/tasks/index' });
          }, 1000);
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
          content: `确定将此事件升级至${departments[res.tapIndex]}吗？`,
          success: (modalRes) => {
            if (modalRes.confirm) {
              setEscalated(true);
              Taro.showToast({ title: '已提交升级申请', icon: 'success' });
            }
          }
        });
      }
    });
  };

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
        <Button className={`${styles.btn} ${styles.btnSecondary}`} onClick={handleCreateTask}>
          创建处置任务
        </Button>
        {!escalated ? (
          <Button className={`${styles.btn} ${styles.btnDanger}`} onClick={handleEscalate}>
            升级处理
          </Button>
        ) : (
          <Button className={`${styles.btn} ${styles.btnPrimary}`} disabled>
            已申请升级
          </Button>
        )}
      </View>
    </View>
  );
};

export default DetailPage;
