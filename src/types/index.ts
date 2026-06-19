export type AlertLevel = 'high' | 'medium' | 'low';

export type SourceType = 'service' | 'social' | 'forum';

export type TaskStatus = 'pending' | 'processing' | 'completed';

export type TaskStepStatus = 'pending' | 'in_progress' | 'completed';

export type EscalationStatus =
  | 'applied'
  | 'accepted'
  | 'in_progress'
  | 'feedback_given'
  | 'resolved'
  | 'rejected';

export type EscalationDepartment = 'brand_pr' | 'consumer_protection' | 'branch_office';

export type TimelineType = 'internal' | 'customer_script' | 'system';

export type FollowUpStatus = 'pending' | 'completed';

export interface HotWord {
  id: string;
  keyword: string;
  count: number;
  level: AlertLevel;
  sources: Record<SourceType, number>;
  trend: 'up' | 'down' | 'stable';
  growthRate: number;
  relatedBranches: string[];
  summary: string;
  customerDemand: string;
  suggestedResponse: string;
  originalPosts: OriginalPost[];
  updatedAt: string;
}

export interface OriginalPost {
  id: string;
  source: SourceType;
  title: string;
  content: string;
  branch: string;
  time: string;
  author: string;
}

export interface TaskStep {
  id: string;
  name: string;
  description: string;
  status: TaskStepStatus;
  result?: string;
  screenshots?: string[];
  completedAt?: string;
  operator?: string;
}

export interface EscalationStage {
  id: string;
  stage: EscalationStatus;
  stageName: string;
  time: string;
  operator?: string;
  note?: string;
}

export interface EscalationRecord {
  id: string;
  taskId: string;
  department: EscalationDepartment;
  departmentName: string;
  reason: string;
  status: EscalationStatus;
  requestTime: string;
  responseTime?: string;
  handler?: string;
  stages: EscalationStage[];
  latestFeedback?: string;
}

export interface CollaborationTimelineItem {
  id: string;
  taskId: string;
  type: TimelineType;
  typeName: string;
  content: string;
  author: string;
  role: string;
  time: string;
  attachments?: string[];
}

export interface DisposalTask {
  id: string;
  hotwordId: string;
  hotword: string;
  level: AlertLevel;
  branch: string;
  customerName: string;
  customerPhone: string;
  status: TaskStatus;
  steps: TaskStep[];
  createdAt: string;
  deadline: string;
  operator: string;
  description: string;
  customerDemand?: string;
  suggestedResponse?: string;
  sourceHotword?: HotWord;
  escalation?: {
    escalated: boolean;
    department?: string;
    reason?: string;
    time?: string;
    escalationId?: string;
  };
  timeline?: CollaborationTimelineItem[];
}

export interface FollowUpRecord {
  id: string;
  recordId: string;
  content: string;
  operator: string;
  time: string;
  resultSatisfaction?: number;
  status: FollowUpStatus;
  contactMethod?: 'phone' | 'onsite' | 'wechat' | 'other';
  actualResult?: string;
  completedAt?: string;
}

export const timelineRoles = [
  { value: 'branch_manager', label: '网点负责人' },
  { value: 'service_supervisor', label: '客服主管' },
  { value: 'consumer_protection', label: '消保部门' },
  { value: 'brand_pr', label: '品牌公关' },
  { value: 'legal', label: '法务合规' },
  { value: 'other', label: '其他' }
] as const;

export type TimelineRole = typeof timelineRoles[number]['value'];

export interface VisitRecord {
  id: string;
  taskId: string;
  hotword: string;
  customerName: string;
  branch: string;
  visitTime: string;
  satisfaction: number;
  result: string;
  operator: string;
  status: 'satisfied' | 'partially_satisfied' | 'unsatisfied';
  followUp?: string;
  conclusion?: string;
  stepsSummary?: string;
  followUps?: FollowUpRecord[];
  followUpStatus?: FollowUpStatus;
}

export const sourceTextMap: Record<SourceType, string> = {
  service: '自有客服',
  social: '社交平台',
  forum: '本地论坛'
};

export const levelTextMap: Record<AlertLevel, string> = {
  high: '快速扩散',
  medium: '中等扩散',
  low: '缓慢扩散'
};

export const statusTextMap: Record<TaskStatus, string> = {
  pending: '待处理',
  processing: '处理中',
  completed: '已完成'
};

export const escalationDeptMap: Record<EscalationDepartment, string> = {
  brand_pr: '品牌公关部',
  consumer_protection: '消保部门',
  branch_office: '分行办公室'
};

export const escalationStatusMap: Record<EscalationStatus, string> = {
  applied: '已申请',
  accepted: '已受理',
  in_progress: '处理中',
  feedback_given: '已反馈',
  resolved: '已解决',
  rejected: '已驳回'
};

export const escalationStageOrder: EscalationStatus[] = [
  'applied',
  'accepted',
  'in_progress',
  'feedback_given',
  'resolved'
];
