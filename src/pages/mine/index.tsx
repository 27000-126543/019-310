import React, { useState, useMemo } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import { useAppStore } from '@/store';
import EscalationCard from '@/components/EscalationCard';
import styles from './index.module.scss';

const MinePage: React.FC = () => {
  const [showEscalations, setShowEscalations] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const { tasks, records, escalations } = useAppStore();

  useDidShow(() => {
    setRefreshKey(k => k + 1);
    console.log('[MinePage] useDidShow, escalations:', escalations.length);
  });

  const pendingTasks = useMemo(
    () => tasks.filter(t => t.status !== 'completed').length,
    [tasks, refreshKey]
  );
  const completedTasks = useMemo(
    () => tasks.filter(t => t.status === 'completed').length,
    [tasks, refreshKey]
  );
  const pendingFollowUp = useMemo(
    () => records.filter(r => r.status !== 'satisfied').length,
    [records, refreshKey]
  );
  const pendingEscalations = useMemo(
    () => escalations.filter(e => e.status === 'pending' || e.status === 'processing').length,
    [escalations, refreshKey]
  );
  const sortedEscalations = useMemo(
    () => [...escalations].sort(
      (a, b) => new Date(b.requestTime).getTime() - new Date(a.requestTime).getTime()
    ),
    [escalations, refreshKey]
  );

  const handleLogout = () => {
    Taro.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '已退出登录', icon: 'none' });
        }
      }
    });
  };

  const handleMenuClick = (text: string) => {
    switch (text) {
      case '我的处置任务':
        Taro.switchTab({ url: '/pages/tasks/index' });
        break;
      case '待回访客户':
        Taro.switchTab({ url: '/pages/records/index' });
        break;
      case '升级申请记录':
        setShowEscalations(true);
        break;
      default:
        Taro.showToast({ title: `${text}功能开发中`, icon: 'none' });
    }
  };

  const handleViewTask = (taskId: string) => {
    setShowEscalations(false);
    setTimeout(() => {
      Taro.navigateTo({
        url: `/pages/task-detail/index?id=${taskId}`
      });
    }, 300);
  };

  const menuGroups = useMemo(() => [
    {
      title: '工作管理',
      items: [
        {
          icon: '📊',
          text: '我的处置任务',
          desc: `进行中 ${pendingTasks} 项`,
          badge: pendingTasks > 0 ? pendingTasks : null
        },
        {
          icon: '📋',
          text: '待回访客户',
          desc: `${pendingFollowUp} 位需跟进`,
          badge: pendingFollowUp > 0 ? pendingFollowUp : null
        },
        {
          icon: '⚡',
          text: '升级申请记录',
          desc: `处理中 ${pendingEscalations} 项`,
          badge: pendingEscalations > 0 ? pendingEscalations : null
        }
      ]
    },
    {
      title: '系统设置',
      items: [
        { icon: '🔔', text: '预警通知设置', desc: '高风险词短信+站内信' },
        { icon: '🏢', text: '切换机构', desc: '朝阳支行' },
        { icon: '❓', text: '帮助与反馈', desc: '' },
        { icon: 'ℹ️', text: '关于系统', desc: '版本 v1.0.0' }
      ]
    }
  ], [pendingTasks, pendingFollowUp, pendingEscalations]);

  return (
    <View className={styles.container}>
      <View className={styles.profileHeader}>
        <View className={styles.profileCard}>
          <View className={styles.avatar}>李</View>
          <View className={styles.profileInfo}>
            <Text className={styles.userName}>李明</Text>
            <Text className={styles.userRole}>网点负责人 / 客服主管</Text>
            <Text className={styles.userBranch}>XX银行 · 朝阳支行</Text>
          </View>
        </View>
      </View>

      <View className={styles.quickStats}>
        <View className={styles.quickStat} onClick={() => Taro.switchTab({ url: '/pages/tasks/index' })}>
          <Text className={styles.quickStatNum}>{pendingTasks}</Text>
          <Text className={styles.quickStatLabel}>待处理</Text>
        </View>
        <View className={styles.quickStat} onClick={() => Taro.switchTab({ url: '/pages/tasks/index' })}>
          <Text className={styles.quickStatNum}>{completedTasks}</Text>
          <Text className={styles.quickStatLabel}>已完成</Text>
        </View>
        <View className={styles.quickStat} onClick={() => Taro.switchTab({ url: '/pages/records/index' })}>
          <Text className={styles.quickStatNum}>{records.length}</Text>
          <Text className={styles.quickStatLabel}>回访数</Text>
        </View>
        <View
          className={classnames(styles.quickStat, styles.escalationStat)}
          onClick={() => setShowEscalations(true)}
        >
          <Text className={styles.quickStatNum}>{pendingEscalations}</Text>
          <Text className={styles.quickStatLabel}>升级中</Text>
          {pendingEscalations > 0 && (
            <View className={styles.escalationBadge}>
              <Text className={styles.escalationBadgeText}>!</Text>
            </View>
          )}
        </View>
      </View>

      {menuGroups.map(group => (
        <View key={group.title} className={styles.section}>
          <Text className={styles.sectionTitle}>{group.title}</Text>
          <View className={styles.menuList}>
            {group.items.map(item => (
              <View
                key={item.text}
                className={styles.menuItem}
                onClick={() => handleMenuClick(item.text)}
              >
                <View className={styles.menuIcon}>
                  <Text>{item.icon}</Text>
                </View>
                <View className={styles.menuContent}>
                  <Text className={styles.menuText}>{item.text}</Text>
                  {item.desc && <Text className={styles.menuDesc}>{item.desc}</Text>}
                </View>
                {item.badge && (
                  <View className={styles.menuBadge}>
                    <Text className={styles.menuBadgeText}>{item.badge}</Text>
                  </View>
                )}
                <Text className={styles.menuArrow}>›</Text>
              </View>
            ))}
          </View>
        </View>
      ))}

      <Button className={styles.logoutBtn} onClick={handleLogout}>
        退出登录
      </Button>

      {showEscalations && (
        <View className={styles.drawerMask}>
          <View className={styles.drawerContent}>
            <View className={styles.drawerHeader}>
              <Text className={styles.drawerTitle}>升级流转跟踪</Text>
              <View
                className={styles.drawerClose}
                onClick={() => setShowEscalations(false)}
              >
                <Text className={styles.drawerCloseText}>×</Text>
              </View>
            </View>

            <ScrollView scrollY className={styles.drawerBody}>
              {sortedEscalations.length === 0 ? (
                <View className={styles.empty}>
                  <Text className={styles.emptyIcon}>📬</Text>
                  <Text className={styles.emptyText}>暂无升级申请</Text>
                  <Text className={styles.emptySub}>申请升级后可在此处查看处理进度</Text>
                </View>
              ) : (
                sortedEscalations.map(esc => (
                  <EscalationCard
                    key={esc.id}
                    data={esc}
                    onViewTask={() => handleViewTask(esc.taskId)}
                  />
                ))
              )}
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
};

export default MinePage;
