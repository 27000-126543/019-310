import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import classnames from 'classnames';
import type { CollaborationTimelineItem, TimelineType } from '@/types';
import { timelineRoles } from '@/types';
import { formatDateTime } from '@/utils';
import styles from './index.module.scss';

interface CollaborationTimelineProps {
  items: CollaborationTimelineItem[];
  onAddInternal?: () => void;
  onAddScript?: () => void;
  canEdit?: boolean;
}

const typeClassMap: Record<TimelineType, string> = {
  internal: 'internal',
  customer_script: 'customer',
  system: 'system'
};

const typeIconMap: Record<TimelineType, string> = {
  internal: '🔒',
  customer_script: '💬',
  system: '⚙️'
};

const roleClassMap: Record<string, string> = {
  branch_manager: 'branch',
  service_supervisor: 'service',
  consumer_protection: 'consumer',
  brand_pr: 'brand',
  legal: 'legal',
  other: 'other'
};

const getRoleValueByLabel = (label: string): string => {
  const found = timelineRoles.find(r => r.label === label);
  return found ? found.value : 'other';
};

const CollaborationTimeline: React.FC<CollaborationTimelineProps> = ({
  items,
  onAddInternal,
  onAddScript,
  canEdit = true
}) => {
  const sorted = [...items].sort(
    (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()
  );

  return (
    <View className={styles.wrapper}>
      {canEdit && (onAddInternal || onAddScript) && (
        <View className={styles.actionBar}>
          {onAddInternal && (
            <Button className={classnames(styles.actionBtn, styles.internalBtn)} onClick={onAddInternal}>
              🔒 添加内部备注
            </Button>
          )}
          {onAddScript && (
            <Button className={classnames(styles.actionBtn, styles.scriptBtn)} onClick={onAddScript}>
              💬 添加客户话术
            </Button>
          )}
        </View>
      )}

      <View className={styles.list}>
        {sorted.length === 0 ? (
          <View className={styles.empty}>
            <Text className={styles.emptyText}>暂无协同记录</Text>
          </View>
        ) : (
          sorted.map(item => {
            const roleValue = getRoleValueByLabel(item.role || '其他');
            return (
              <View key={item.id} className={styles.item}>
                <View className={styles.connector}>
                  <View className={classnames(styles.dot, styles[typeClassMap[item.type]])}>
                    <Text className={styles.dotIcon}>{typeIconMap[item.type]}</Text>
                  </View>
                  <View className={styles.line} />
                </View>

                <View className={styles.content}>
                  <View className={styles.header}>
                    <View className={classnames(styles.typeTag, styles[typeClassMap[item.type]])}>
                      <Text>{item.typeName}</Text>
                    </View>
                    <View className={classnames(styles.roleTag, styles[`role-${roleClassMap[roleValue]}`])}>
                      <Text>{item.role}</Text>
                    </View>
                    <Text className={styles.time}>{formatDateTime(item.time)}</Text>
                  </View>

                  <View className={styles.meta}>
                    <Text className={styles.author}>{item.author}</Text>
                  </View>

                  <View className={classnames(styles.body, styles[typeClassMap[item.type]])}>
                    <Text className={styles.bodyText}>{item.content}</Text>
                  </View>

                  {item.attachments && item.attachments.length > 0 && (
                    <View className={styles.attachments}>
                      {item.attachments.map((path, i) => (
                        <Text key={i} className={styles.attachText}>📎 附件{i + 1}</Text>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            );
          })
        )}
      </View>
    </View>
  );
};

export default CollaborationTimeline;
