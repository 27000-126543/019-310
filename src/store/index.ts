import { create } from 'zustand';
import type { DisposalTask, VisitRecord, TaskStep, EscalationRecord, HotWord, EscalationDepartment } from '@/types';
import { escalationDeptMap } from '@/types';
import { tasksData } from '@/data/tasks';
import { recordsData } from '@/data/records';

interface AppState {
  tasks: DisposalTask[];
  records: VisitRecord[];
  escalations: EscalationRecord[];
  activeTaskId: string | null;
  lastSavedAt: string | null;

  getTaskById: (id: string) => DisposalTask | undefined;
  getEscalationById: (id: string) => EscalationRecord | undefined;
  getEscalationByTaskId: (taskId: string) => EscalationRecord | undefined;

  addTask: (task: Omit<DisposalTask, 'id' | 'createdAt'>) => DisposalTask;
  updateTask: (id: string, updates: Partial<DisposalTask>) => void;
  updateTaskStep: (taskId: string, stepId: string, updates: Partial<TaskStep>) => void;
  completeTaskStep: (taskId: string, stepId: string, result: string, screenshots?: string[]) => void;

  addRecordFromTask: (taskId: string, satisfaction: number, conclusion: string) => VisitRecord | null;
  addRecord: (record: Omit<VisitRecord, 'id'>) => VisitRecord;

  requestEscalation: (taskId: string, department: EscalationDepartment, reason: string) => EscalationRecord;
  updateEscalation: (id: string, updates: Partial<EscalationRecord>) => void;

  setActiveTaskId: (id: string | null) => void;
  clearAll: () => void;
}

const generateId = (prefix: string) => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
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

const initialTasks: DisposalTask[] = tasksData.map(t => ({
  ...t,
  customerDemand: '客户希望问题得到快速解决',
  suggestedResponse: '我们会尽快处理您的投诉'
}));

export const useAppStore = create<AppState>((set, get) => ({
  tasks: initialTasks,
  records: recordsData,
  escalations: [],
  activeTaskId: null,
  lastSavedAt: null,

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
      steps: taskData.steps?.length ? taskData.steps : createDefaultSteps()
    };

    set((state) => ({
      tasks: [newTask, ...state.tasks],
      lastSavedAt: new Date().toISOString()
    }));

    console.log('[Store] Task added:', newTask.id, newTask.hotword);
    return newTask;
  },

  updateTask: (id, updates) => {
    set((state) => ({
      tasks: state.tasks.map(t => (t.id === id ? { ...t, ...updates } : t)),
      lastSavedAt: new Date().toISOString()
    }));
    console.log('[Store] Task updated:', id, updates);
  },

  updateTaskStep: (taskId, stepId, updates) => {
    set((state) => ({
      tasks: state.tasks.map(task => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          steps: task.steps.map(step => (step.id === stepId ? { ...step, ...updates } : step))
        };
      }),
      lastSavedAt: new Date().toISOString()
    }));
    console.log('[Store] Step updated:', taskId, stepId, updates);
  },

  completeTaskStep: (taskId, stepId, result, screenshots = []) => {
    const now = new Date().toISOString();
    set((state) => {
      const newTasks = state.tasks.map(task => {
        if (task.id !== taskId) return task;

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

        const allCompleted = newSteps.every(s => s.status === 'completed');
        const anyInProgress = newSteps.some(s => s.status === 'in_progress');
        const newStatus = allCompleted
          ? 'completed' as const
          : anyInProgress
          ? 'processing' as const
          : task.status;

        return {
          ...task,
          steps: newSteps,
          status: newStatus
        };
      });

      return {
        tasks: newTasks,
        lastSavedAt: now
      };
    });
    console.log('[Store] Step completed:', taskId, stepId);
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
      stepsSummary
    };

    set((state) => ({
      records: [newRecord, ...state.records],
      lastSavedAt: new Date().toISOString()
    }));

    console.log('[Store] Record created from task:', newRecord.id);
    return newRecord;
  },

  addRecord: (recordData) => {
    const newRecord: VisitRecord = {
      ...recordData,
      id: generateId('record')
    };

    set((state) => ({
      records: [newRecord, ...state.records],
      lastSavedAt: new Date().toISOString()
    }));

    return newRecord;
  },

  requestEscalation: (taskId, department, reason) => {
    const task = get().tasks.find(t => t.id === taskId);
    if (!task) {
      throw new Error('Task not found');
    }

    const escalation: EscalationRecord = {
      id: generateId('esc'),
      taskId,
      department,
      departmentName: escalationDeptMap[department],
      reason,
      status: 'pending',
      requestTime: new Date().toISOString(),
      handler: '待分配'
    };

    set((state) => ({
      escalations: [escalation, ...state.escalations],
      tasks: state.tasks.map(t =>
        t.id === taskId
          ? {
              ...t,
              escalation: {
                escalated: true,
                department: escalation.departmentName,
                reason,
                time: escalation.requestTime,
                escalationId: escalation.id
              }
            }
          : t
      ),
      lastSavedAt: new Date().toISOString()
    }));

    console.log('[Store] Escalation requested:', escalation.id, department);
    return escalation;
  },

  updateEscalation: (id, updates) => {
    set((state) => ({
      escalations: state.escalations.map(e => (e.id === id ? { ...e, ...updates } : e)),
      lastSavedAt: new Date().toISOString()
    }));
    console.log('[Store] Escalation updated:', id, updates);
  },

  setActiveTaskId: (id) => {
    set({ activeTaskId: id });
  },

  clearAll: () => {
    set({
      tasks: initialTasks,
      records: recordsData,
      escalations: [],
      activeTaskId: null,
      lastSavedAt: null
    });
  }
}));
