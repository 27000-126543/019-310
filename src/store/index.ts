import { create } from 'zustand';
import Taro from '@tarojs/taro';
import type {
  DisposalTask,
  VisitRecord,
  TaskStep,
  EscalationRecord,
  HotWord,
  EscalationDepartment,
  EscalationStatus,
  CollaborationTimelineItem,
  TimelineType,
  FollowUpRecord,
  TaskStatus,
  EscalationStage
} from '@/types';
import {
  escalationDeptMap,
  escalationStatusMap,
  escalationStageOrder,
  timelineRoles
} from '@/types';
import { tasksData } from '@/data/tasks';
import { recordsData } from '@/data/records';

const STORAGE_KEY = 'bank_舆情_app_store_v1';

interface PersistedData {
  tasks: DisposalTask[];
  records: VisitRecord[];
  escalations: EscalationRecord[];
  savedAt: string;
}

const generateId = (prefix: string) => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

const loadFromStorage = (): PersistedData | null => {
  try {
    const raw = Taro.getStorageSync(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      console.log('[Store] Loaded from storage, tasks:', data.tasks?.length,
        'records:', data.records?.length,
        'escalations:', data.escalations?.length);
      return data;
    }
  } catch (e) {
    console.warn('[Store] Failed to load from storage:', e);
  }
  return null;
};

const saveToStorage = (data: PersistedData) => {
  try {
    Taro.setStorageSync(STORAGE_KEY, JSON.stringify(data));
    console.log('[Store] Saved to storage, tasks:', data.tasks.length);
  } catch (e) {
    console.warn('[Store] Failed to save to storage:', e);
  }
};

const createDefaultSteps = (): TaskStep[] => [
  {
    id: generateId('step'),
    name: '核实事实',
    description: '联系客户核实投诉详情，确认事件经过、相关证据等信息',
    status: 'pending'
  },
  {
    id: generateId('step'),
    name: '联系客户',
    description: '与客户沟通，了解诉求，给出初步解决方案，安抚客户情绪',
    status: 'pending'
  },
  {
    id: generateId('step'),
    name: '同步分行',
    description: '将情况同步至分行相关部门，请示处理方案，获取支持',
    status: 'pending'
  },
  {
    id: generateId('step'),
    name: '完成回访',
    description: '处理完成后回访客户，确认满意度，记录处理结果',
    status: 'pending'
  }
];

const computeTaskStatus = (steps: TaskStep[]): TaskStatus => {
  if (!steps || steps.length === 0) return 'pending';
  const allCompleted = steps.every(s => s.status === 'completed');
  if (allCompleted) return 'completed';
  const anyInProgress = steps.some(s => s.status === 'in_progress');
  const anyCompleted = steps.some(s => s.status === 'completed');
  return (anyInProgress || anyCompleted) ? 'processing' : 'pending';
};

const addTimelineToTask = (
  task: DisposalTask,
  item: Omit<CollaborationTimelineItem, 'id' | 'taskId' | 'time'>
): DisposalTask => {
  const newItem: CollaborationTimelineItem = {
    ...item,
    id: generateId('tl'),
    taskId: task.id,
    time: new Date().toISOString()
  };
  return {
    ...task,
    timeline: [...(task.timeline || []), newItem]
  };
};

const buildInitialEscalationsFromTasks = (
  tasks: DisposalTask[]
): { tasks: DisposalTask[]; escalations: EscalationRecord[] } => {
  const escalations: EscalationRecord[] = [];

  const updatedTasks = tasks.map(task => {
    if (task.escalation?.escalated && !task.escalation.escalationId) {
      const deptKey = (Object.keys(escalationDeptMap) as EscalationDepartment[]).find(
        key => escalationDeptMap[key] === task.escalation!.department
      ) || 'consumer_protection';

      const now = task.escalation.time || new Date().toISOString();
      const stages: EscalationStage[] = [
        {
          id: generateId('stage'),
          stage: 'applied',
          stageName: escalationStatusMap['applied'],
          time: now,
          operator: '系统导入',
          note: task.escalation.reason
        },
        {
          id: generateId('stage'),
          stage: 'accepted',
          stageName: escalationStatusMap['accepted'],
          time: new Date(new Date(now).getTime() + 30 * 60 * 1000).toISOString(),
          operator: '处理人员',
          note: '已受理，正在评估中'
        }
      ];

      const escalation: EscalationRecord = {
        id: generateId('esc'),
        taskId: task.id,
        department: deptKey,
        departmentName: task.escalation.department || escalationDeptMap[deptKey],
        reason: task.escalation.reason || '存量升级任务',
        status: 'in_progress',
        requestTime: now,
        handler: '待分配',
        stages,
        latestFeedback: '已受理，正在评估中'
      };
      escalations.push(escalation);

      return {
        ...task,
        escalation: {
          ...task.escalation,
          escalationId: escalation.id
        },
        timeline: [
          ...(task.timeline || []),
          {
            id: generateId('tl'),
            taskId: task.id,
            type: 'system' as const,
            typeName: '系统',
            content: `已向【${escalation.departmentName}】申请升级处理：${task.escalation!.reason || '存量升级任务'}`,
            author: '系统',
            role: '系统',
            time: now
          }
        ]
      };
    }
    return task;
  });

  return { tasks: updatedTasks, escalations };
};

const loaded = loadFromStorage();

let initialTasks: DisposalTask[];
let initialEscalations: EscalationRecord[];

if (loaded?.tasks?.length) {
  const existingEscalations = loaded.escalations || [];
  const existingTaskIds = new Set(existingEscalations.map(e => e.taskId));
  
  const tasksMissingEsc = loaded.tasks.filter(
    t => t.escalation?.escalated && !existingTaskIds.has(t.id)
  );
  
  if (tasksMissingEsc.length > 0) {
    const { tasks: tasksWithEsc, escalations: escFromTasks } = buildInitialEscalationsFromTasks(loaded.tasks);
    initialTasks = tasksWithEsc;
    const newEscalations = escFromTasks.filter(e => !existingTaskIds.has(e.taskId));
    initialEscalations = [...existingEscalations, ...newEscalations];
  } else {
    initialTasks = loaded.tasks;
    initialEscalations = existingEscalations;
  }
} else {
  const baseTasks = tasksData.map(t => ({
    ...t,
    customerDemand: '客户希望问题得到快速解决',
    suggestedResponse: '我们会尽快处理您的投诉',
    timeline: [
      {
        id: generateId('tl'),
        taskId: t.id,
        type: 'system' as const,
        typeName: '系统',
        content: '任务已创建，请尽快开始处理',
        author: '系统',
        role: '系统',
        time: t.createdAt
      }
    ]
  }));

  const { tasks: tasksWithEsc, escalations: escFromTasks } = buildInitialEscalationsFromTasks(baseTasks);
  initialTasks = tasksWithEsc;
  initialEscalations = escFromTasks;
}

const initialRecords: VisitRecord[] = loaded?.records?.length
  ? loaded.records
  : recordsData.map(r => ({
      ...r,
      followUps: [] as FollowUpRecord[],
      followUpStatus: undefined as any
    }));

interface AppState {
  tasks: DisposalTask[];
  records: VisitRecord[];
  escalations: EscalationRecord[];
  activeTaskId: string | null;
  lastSavedAt: string | null;
  loadedFromStorage: boolean;

  persist: () => void;

  getTaskById: (id: string) => DisposalTask | undefined;
  getEscalationById: (id: string) => EscalationRecord | undefined;
  getEscalationByTaskId: (taskId: string) => EscalationRecord | undefined;

  addTask: (task: Omit<DisposalTask, 'id' | 'createdAt'>) => DisposalTask;
  updateTask: (id: string, updates: Partial<DisposalTask>) => void;
  updateTaskStep: (taskId: string, stepId: string, updates: Partial<TaskStep>) => void;
  completeTaskStep: (taskId: string, stepId: string, result: string, screenshots?: string[]) => void;
  recomputeTaskStatus: (taskId: string) => void;

  addTimelineItem: (
    taskId: string,
    type: TimelineType,
    content: string,
    author?: string,
    role?: string,
    attachments?: string[]
  ) => void;

  addRecordFromTask: (taskId: string, satisfaction: number, conclusion: string) => VisitRecord | null;
  addRecord: (record: Omit<VisitRecord, 'id'>) => VisitRecord;
  addFollowUp: (recordId: string, content: string, contactMethod?: FollowUpRecord['contactMethod']) => FollowUpRecord;
  completeFollowUp: (recordId: string, followUpId: string, resultSatisfaction?: number, actualResult?: string) => void;

  requestEscalation: (taskId: string, department: EscalationDepartment, reason: string) => EscalationRecord;
  advanceEscalation: (id: string, nextStatus: EscalationStatus, note?: string, handler?: string) => void;
  addEscalationStage: (id: string, status: EscalationStatus, note?: string, operator?: string) => void;
  updateEscalation: (id: string, updates: Partial<EscalationRecord>) => void;

  setActiveTaskId: (id: string | null) => void;
  clearAll: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  tasks: initialTasks,
  records: initialRecords,
  escalations: initialEscalations,
  activeTaskId: null,
  lastSavedAt: loaded?.savedAt || null,
  loadedFromStorage: !!loaded,

  persist: () => {
    const { tasks, records, escalations } = get();
    saveToStorage({
      tasks,
      records,
      escalations,
      savedAt: new Date().toISOString()
    });
    set({ lastSavedAt: new Date().toISOString() });
  },

  getTaskById: (id) => {
    return get().tasks.find(t => t.id === id);
  },

  getEscalationById: (id) => {
    return get().escalations.find(e => e.id === id);
  },

  getEscalationByTaskId: (taskId) => {
    return get().escalations.find(e => e.taskId === taskId);
  },

  addTask: (taskData) => {
    const newTask: DisposalTask = {
      ...taskData,
      id: generateId('task'),
      createdAt: new Date().toISOString(),
      steps: taskData.steps?.length ? taskData.steps : createDefaultSteps(),
      timeline: [
        {
          id: generateId('tl'),
          taskId: '',
          type: 'system',
          typeName: '系统',
          content: `任务已创建，来自热词"${taskData.hotword}"`,
          author: '系统',
          role: '系统',
          time: new Date().toISOString()
        }
      ]
    };
    newTask.timeline![0].taskId = newTask.id;

    set((state) => {
      const tasks = [newTask, ...state.tasks];
      return {
        tasks,
        lastSavedAt: new Date().toISOString()
      };
    });

    console.log('[Store] Task added:', newTask.id, newTask.hotword);
    get().persist();
    return newTask;
  },

  updateTask: (id, updates) => {
    set((state) => ({
      tasks: state.tasks.map(t => (t.id === id ? { ...t, ...updates } : t)),
      lastSavedAt: new Date().toISOString()
    }));
    console.log('[Store] Task updated:', id, updates);
    get().persist();
  },

  updateTaskStep: (taskId, stepId, updates) => {
    set((state) => {
      const tasks = state.tasks.map(task => {
        if (task.id !== taskId) return task;
        const newSteps = task.steps.map(step =>
          step.id === stepId ? { ...step, ...updates } : step
        );
        const newStatus = computeTaskStatus(newSteps);
        return { ...task, steps: newSteps, status: newStatus };
      });
      return {
        tasks,
        lastSavedAt: new Date().toISOString()
      };
    });
    console.log('[Store] Step updated:', taskId, stepId, updates);
    get().persist();
  },

  completeTaskStep: (taskId, stepId, result, screenshots = []) => {
    const now = new Date().toISOString();
    set((state) => {
      const tasks = state.tasks.map(task => {
        if (task.id !== taskId) return task;

        const targetStep = task.steps.find(s => s.id === stepId);
        if (!targetStep) return task;

        const newSteps = task.steps.map(step => {
          if (step.id !== stepId) return step;
          return {
            ...step,
            status: 'completed' as const,
            result,
            screenshots: [...(step.screenshots || []), ...screenshots],
            completedAt: now,
            operator: '当前用户'
          };
        });

        const newStatus = computeTaskStatus(newSteps);

        let updatedTask = { ...task, steps: newSteps, status: newStatus };

        const timelineEntry: CollaborationTimelineItem = {
          id: generateId('tl'),
          taskId,
          type: 'system',
          typeName: '系统',
          content: `【${targetStep.name}】已完成，结果：${result.slice(0, 40)}${result.length > 40 ? '...' : ''}`,
          author: '系统',
          role: '系统',
          time: now
        };
        updatedTask.timeline = [...(updatedTask.timeline || []), timelineEntry];

        return updatedTask;
      });

      return {
        tasks,
        lastSavedAt: now
      };
    });
    console.log('[Store] Step completed:', taskId, stepId);
    get().persist();
  },

  recomputeTaskStatus: (taskId) => {
    const task = get().tasks.find(t => t.id === taskId);
    if (task) {
      const newStatus = computeTaskStatus(task.steps);
      if (newStatus !== task.status) {
        get().updateTask(taskId, { status: newStatus });
      }
    }
  },

  addTimelineItem: (taskId, type, content, author = '当前用户', role, attachments) => {
    const typeName = type === 'internal' ? '内部备注' : type === 'customer_script' ? '客户话术' : '系统';
    const roleName = role || (author === '当前用户' ? '网点负责人' : '其他');

    set((state) => {
      const tasks = state.tasks.map(task => {
        if (task.id !== taskId) return task;
        return addTimelineToTask(task, {
          type,
          typeName,
          content,
          author,
          role: roleName,
          attachments
        });
      });
      return {
        tasks,
        lastSavedAt: new Date().toISOString()
      };
    });
    console.log('[Store] Timeline added:', taskId, type, content.slice(0, 30));
    get().persist();
  },

  addRecordFromTask: (taskId, satisfaction, conclusion) => {
    const task = get().tasks.find(t => t.id === taskId);
    if (!task) {
      console.error('[Store] Task not found for record creation:', taskId);
      return null;
    }

    const statusMap: Record<number, VisitRecord['status']> = {
      5: 'satisfied',
      4: 'satisfied',
      3: 'partially_satisfied',
      2: 'partially_satisfied',
      1: 'unsatisfied'
    };

    const stepsSummary = task.steps
      .filter(s => s.status === 'completed')
      .map(s => `【${s.name}】${s.result || '已完成'}`)
      .join('\n');

    const newRecord: VisitRecord = {
      id: generateId('record'),
      taskId,
      hotword: task.hotword,
      customerName: task.customerName,
      branch: task.branch,
      visitTime: new Date().toISOString(),
      satisfaction,
      result: conclusion,
      operator: '当前用户',
      status: statusMap[satisfaction] || 'partially_satisfied',
      conclusion,
      stepsSummary,
      followUps: [],
      followUpStatus: (statusMap[satisfaction] !== 'satisfied') ? 'pending' : undefined
    };

    set((state) => ({
      records: [newRecord, ...state.records],
      lastSavedAt: new Date().toISOString()
    }));

    console.log('[Store] Record created from task:', newRecord.id);
    get().persist();
    return newRecord;
  },

  addRecord: (recordData) => {
    const newRecord: VisitRecord = {
      ...recordData,
      id: generateId('record'),
      followUps: [],
      followUpStatus: (recordData as any).followUpStatus
    };

    set((state) => ({
      records: [newRecord, ...state.records],
      lastSavedAt: new Date().toISOString()
    }));

    get().persist();
    return newRecord;
  },

  addFollowUp: (recordId, content, contactMethod = 'phone') => {
    const newFollowUp: FollowUpRecord = {
      id: generateId('fu'),
      recordId,
      content,
      operator: '当前用户',
      time: new Date().toISOString(),
      status: 'pending',
      contactMethod
    };

    set((state) => ({
      records: state.records.map(r =>
        r.id === recordId
          ? {
              ...r,
              followUps: [...(r.followUps || []), newFollowUp],
              followUpStatus: 'pending'
            }
          : r
      ),
      lastSavedAt: new Date().toISOString()
    }));

    console.log('[Store] FollowUp added:', recordId, content.slice(0, 30));
    get().persist();
    return newFollowUp;
  },

  completeFollowUp: (recordId, followUpId, resultSatisfaction, actualResult) => {
    const now = new Date().toISOString();
    set((state) => {
      const records = state.records.map(r => {
        if (r.id !== recordId) return r;

        const followUps = (r.followUps || []).map(f =>
          f.id === followUpId
            ? {
                ...f,
                status: 'completed' as const,
                resultSatisfaction,
                actualResult,
                completedAt: now
              }
            : f
        );

        const allCompleted = followUps.length > 0 && followUps.every(f => f.status === 'completed');
        let finalSatisfaction = r.satisfaction;
        if (resultSatisfaction && resultSatisfaction > finalSatisfaction) {
          finalSatisfaction = resultSatisfaction;
        }

        const statusMap: Record<number, VisitRecord['status']> = {
          5: 'satisfied',
          4: 'satisfied',
          3: 'partially_satisfied',
          2: 'partially_satisfied',
          1: 'unsatisfied'
        };

        const completedFu = followUps.find(f => f.id === followUpId);
        const lastContact = actualResult || completedFu?.content || '已完成跟进';

        return {
          ...r,
          followUps,
          followUpStatus: allCompleted ? 'completed' : 'pending',
          satisfaction: finalSatisfaction,
          status: allCompleted && finalSatisfaction >= 4 ? 'satisfied' : r.status,
          result: allCompleted
            ? `${r.result}\n\n【最终跟进结果】${lastContact}`
            : r.result,
          followUp: lastContact
        };
      });

      return {
        records,
        lastSavedAt: now
      };
    });

    console.log('[Store] FollowUp completed:', recordId, followUpId);
    get().persist();
  },

  requestEscalation: (taskId, department, reason) => {
    const task = get().tasks.find(t => t.id === taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    const now = new Date().toISOString();
    const firstStage = {
      id: generateId('stage'),
      stage: 'applied' as EscalationStatus,
      stageName: escalationStatusMap['applied'],
      time: now,
      operator: '当前用户',
      note: `升级申请提交，原因：${reason}`
    };

    const escalation: EscalationRecord = {
      id: generateId('esc'),
      taskId,
      department,
      departmentName: escalationDeptMap[department],
      reason,
      status: 'applied',
      requestTime: now,
      handler: '待分配',
      stages: [firstStage]
    };

    set((state) => ({
      escalations: [escalation, ...state.escalations],
      tasks: state.tasks.map(t => {
        if (t.id !== taskId) return t;
        const withEsc = {
          ...t,
          escalation: {
            escalated: true,
            department: escalation.departmentName,
            reason,
            time: escalation.requestTime,
            escalationId: escalation.id
          }
        };
        return addTimelineToTask(withEsc, {
          type: 'system',
          typeName: '系统',
          content: `已向【${escalation.departmentName}】申请升级处理：${reason}`,
          author: '系统',
          role: '系统'
        });
      }),
      lastSavedAt: now
    }));

    console.log('[Store] Escalation requested:', escalation.id, department);
    get().persist();
    return escalation;
  },

  advanceEscalation: (id, nextStatus, note, handler) => {
    const now = new Date().toISOString();
    const stageName = escalationStatusMap[nextStatus];

    set((state) => {
      const newStage = {
        id: generateId('stage'),
        stage: nextStatus,
        stageName,
        time: now,
        operator: handler || '处理人员',
        note
      };

      const escalations = state.escalations.map(e => {
        if (e.id !== id) return e;
        return {
          ...e,
          status: nextStatus,
          stages: [...e.stages, newStage],
          handler: handler || e.handler,
          latestFeedback: note || e.latestFeedback,
          responseTime: now
        };
      });

      const targetEsc = escalations.find(e => e.id === id);
      const tasks = targetEsc
        ? state.tasks.map(t => {
            if (t.id !== targetEsc.taskId) return t;
            return addTimelineToTask(t, {
              type: 'system',
              typeName: '系统',
              content: `升级【${stageName}】${note ? `：${note.slice(0, 40)}` : ''}`,
              author: '系统',
              role: '系统'
            });
          })
        : state.tasks;

      return {
        escalations,
        tasks,
        lastSavedAt: now
      };
    });

    console.log('[Store] Escalation advanced:', id, '→', nextStatus);
    get().persist();
  },

  addEscalationStage: (id, status, note, operator = '处理人员') => {
    get().advanceEscalation(id, status, note, operator);
  },

  updateEscalation: (id, updates) => {
    set((state) => ({
      escalations: state.escalations.map(e => (e.id === id ? { ...e, ...updates } : e)),
      lastSavedAt: new Date().toISOString()
    }));
    console.log('[Store] Escalation updated:', id, updates);
    get().persist();
  },

  setActiveTaskId: (id) => {
    set({ activeTaskId: id });
  },

  clearAll: () => {
    try {
      Taro.removeStorageSync(STORAGE_KEY);
    } catch (e) {
      console.warn(e);
    }
    set({
      tasks: initialTasks,
      records: initialRecords,
      escalations: [],
      activeTaskId: null,
      lastSavedAt: null
    });
  }
}));

const initialEscCount = loaded?.escalations?.length || 0;
const finalEscCount = initialEscalations.length;
const taskCountBefore = loaded?.tasks?.length || 0;
const tasksNeedUpgrade = taskCountBefore > 0
  ? loaded!.tasks.filter(t => t.escalation?.escalated && !t.escalation?.escalationId).length
  : 0;

if (loaded && (finalEscCount > initialEscCount || tasksNeedUpgrade > 0)) {
  console.log('[Store] 补齐存量升级数据，自动持久化');
  useAppStore.getState().persist();
}
