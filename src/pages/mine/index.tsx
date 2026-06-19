import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { tasksData } from '@/data/tasks';
import { recordsData } from '@/data/records';
import styles from './index.module.scss';

const menuGroups = [
  {
    title: '工作管理',
    items: [
      { icon: '📊', text: '我的处置任务', desc: `进行中 ${tasksData.filter(t => t.status !== 'completed').length} 项` },
      { icon: '📋', text: '待回访客户', desc: `${recordsData.filter(r => r.status !== 'satisfied').length} 位需跟进` },
      { icon: '⚡', text: '升级申请记录', desc: '查看历史升级申请' }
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
];

const MinePage: React.FC = () => {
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
    Taro.showToast({ title: `${text}功能开发中`, icon: 'none' });
  };

  const pendingTasks = tasksData.filter(t => t.status !== 'completed').length;
  const completedTasks = tasksData.filter(t => t.status === 'completed').length;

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
        <View className={styles.quickStat}>
          <Text className={styles.quickStatNum}>{pendingTasks}</Text>
          <Text className={styles.quickStatLabel}>待处理</Text>
        </View>
        <View className={styles.quickStat}>
          <Text className={styles.quickStatNum}>{completedTasks}</Text>
          <Text className={styles.quickStatLabel}>已完成</Text>
        </View>
        <View className={styles.quickStat}>
          <Text className={styles.quickStatNum}>{recordsData.length}</Text>
          <Text className={styles.quickStatLabel}>回访数</Text>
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
                <Text className={styles.menuArrow}>›</Text>
              </View>
            ))}
          </View>
        </View>
      ))}

      <Button className={styles.logoutBtn} onClick={handleLogout}>
        退出登录
      </Button>
    </View>
  );
};

export default MinePage;
