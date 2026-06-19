import type { VisitRecord } from '@/types';

export const recordsData: VisitRecord[] = [
  {
    id: 'r1',
    taskId: 't3',
    hotword: '排队太久',
    customerName: '李先生',
    branch: '朝阳支行',
    visitTime: new Date(Date.now() - 3600000 * 10).toISOString(),
    satisfaction: 5,
    result: '客户接受致歉，对改进措施表示理解和认可。已向客户介绍手机银行常用功能，客户表示会尝试使用线上渠道。',
    operator: '李明（朝阳支行客户经理）',
    status: 'satisfied'
  },
  {
    id: 'r2',
    taskId: 't0',
    hotword: '转账失败',
    customerName: '赵女士',
    branch: '西城支行',
    visitTime: new Date(Date.now() - 3600000 * 36).toISOString(),
    satisfaction: 4,
    result: '客户手机银行转账失败，经核实为操作问题，已指导客户正确操作。客户基本满意，但希望界面更友好。',
    operator: '王磊（西城支行客服）',
    status: 'partially_satisfied',
    followUp: '已反馈手机银行优化建议至电子银行部'
  },
  {
    id: 'r3',
    taskId: 't00',
    hotword: '年费争议',
    customerName: '孙先生',
    branch: '海淀支行',
    visitTime: new Date(Date.now() - 3600000 * 60).toISOString(),
    satisfaction: 5,
    result: '客户对信用卡年费收取有异议，经解释刷卡免年费政策后客户理解，已协助客户满足免年费条件。',
    operator: '孙伟（信用卡中心）',
    status: 'satisfied'
  },
  {
    id: 'r4',
    taskId: 't000',
    hotword: '服务态度',
    customerName: '周女士',
    branch: '丰台支行',
    visitTime: new Date(Date.now() - 3600000 * 84).toISOString(),
    satisfaction: 3,
    result: '客户投诉大堂经理态度敷衍，经核实当班人员确实存在服务不到位的情况。已对当事人批评教育并向客户致歉。客户接受道歉但仍有情绪。',
    operator: '张主任（丰台支行）',
    status: 'partially_satisfied',
    followUp: '一周后再次回访，持续跟踪客户体验'
  },
  {
    id: 'r5',
    taskId: 't0000',
    hotword: '理财销售误导',
    customerName: '吴大爷',
    branch: '通州支行',
    visitTime: new Date(Date.now() - 3600000 * 120).toISOString(),
    satisfaction: 2,
    result: '客户称购买时理财经理承诺保本但实际亏损。经核查销售录音，确实存在表述不严谨问题。正在与客户协商解决方案。',
    operator: '钱经理（通州支行）',
    status: 'unsatisfied',
    followUp: '已升级至分行消保部，预计3个工作日内给出最终方案'
  },
  {
    id: 'r6',
    taskId: 't00000',
    hotword: '短信通知收费',
    customerName: '郑女士',
    branch: '石景山支行',
    visitTime: new Date(Date.now() - 3600000 * 150).toISOString(),
    satisfaction: 4,
    result: '客户质疑短信通知收费未提前告知，经查确为开户时未明确说明。已为客户取消收费并赠送3个月服务。',
    operator: '行长助理（石景山支行）',
    status: 'partially_satisfied'
  }
];
