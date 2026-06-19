import type { DisposalTask } from '@/types';

export const tasksData: DisposalTask[] = [
  {
    id: 't1',
    hotwordId: '1',
    hotword: '提前还款',
    level: 'high',
    branch: '朝阳支行',
    customerName: '张先生',
    customerPhone: '138****5678',
    status: 'processing',
    description: '客户投诉提前还款预约等待时间过长，已等待3周，要求尽快处理并给出明确时间。',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    deadline: new Date(Date.now() + 3600000 * 24).toISOString(),
    operator: '李明（朝阳支行客户经理）',
    steps: [
      {
        id: 's1',
        name: '核实事实',
        description: '联系客户核实投诉详情，确认预约时间、贷款合同等信息',
        status: 'completed',
        result: '客户于5月10日提交提前还款申请，预约排期至7月中旬，客户认为等待时间过长。贷款合同约定提前还款需提前15天预约，未约定最长等待期限。',
        screenshots: [],
        completedAt: new Date(Date.now() - 3600000 * 20).toISOString(),
        operator: '李明'
      },
      {
        id: 's2',
        name: '联系客户',
        description: '与客户沟通，了解诉求，给出初步解决方案',
        status: 'in_progress',
        result: '',
        screenshots: [],
        operator: '李明'
      },
      {
        id: 's3',
        name: '同步分行',
        description: '将情况同步至分行消保部门，请示处理方案',
        status: 'pending',
        result: '',
        screenshots: [],
        operator: ''
      },
      {
        id: 's4',
        name: '完成回访',
        description: '处理完成后回访客户，确认满意度',
        status: 'pending',
        result: '',
        screenshots: [],
        operator: ''
      }
    ],
    escalation: {
      escalated: false
    }
  },
  {
    id: 't2',
    hotwordId: '2',
    hotword: '理财亏损',
    level: 'high',
    branch: '东城支行',
    customerName: '王阿姨',
    customerPhone: '136****1234',
    status: 'pending',
    description: '客户购买的R2级理财产品亏损约2万元，到网点现场投诉，情绪激动。',
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    deadline: new Date(Date.now() + 3600000 * 12).toISOString(),
    operator: '赵芳（东城支行理财经理）',
    steps: [
      {
        id: 's5',
        name: '核实事实',
        description: '核实客户购买产品信息、风险测评结果、亏损情况',
        status: 'pending',
        result: '',
        screenshots: [],
        operator: ''
      },
      {
        id: 's6',
        name: '联系客户',
        description: '安抚客户情绪，解释产品净值波动原因',
        status: 'pending',
        result: '',
        screenshots: [],
        operator: ''
      },
      {
        id: 's7',
        name: '同步分行',
        description: '报告分行，请求产品部门支持解释材料',
        status: 'pending',
        result: '',
        screenshots: [],
        operator: ''
      },
      {
        id: 's8',
        name: '完成回访',
        description: '确认客户理解产品风险，记录满意度',
        status: 'pending',
        result: '',
        screenshots: [],
        operator: ''
      }
    ],
    escalation: {
      escalated: true,
      department: '品牌公关部',
      reason: '客户已在社交平台发布视频，播放量超过1万，存在舆情扩散风险',
      time: new Date(Date.now() - 3600000 * 2).toISOString()
    }
  },
  {
    id: 't3',
    hotwordId: '3',
    hotword: '排队太久',
    level: 'medium',
    branch: '朝阳支行',
    customerName: '李先生',
    customerPhone: '139****8888',
    status: 'completed',
    description: '客户投诉网点排队超过1小时，只开2个窗口但有50多人等待。',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    deadline: new Date(Date.now() - 3600000 * 12).toISOString(),
    operator: '李明（朝阳支行客户经理）',
    steps: [
      {
        id: 's9',
        name: '核实事实',
        description: '调取当日监控和叫号数据',
        status: 'completed',
        result: '当日上午10-11点共开3个窗口，最高峰等待42人，平均等待时长48分钟。因2名柜员临时请假，导致窗口不足。',
        screenshots: [],
        completedAt: new Date(Date.now() - 3600000 * 44).toISOString(),
        operator: '李明'
      },
      {
        id: 's10',
        name: '联系客户',
        description: '电话回访客户致歉',
        status: 'completed',
        result: '客户接受道歉，表示理解，对后续改进措施表示关注。',
        screenshots: [],
        completedAt: new Date(Date.now() - 3600000 * 36).toISOString(),
        operator: '李明'
      },
      {
        id: 's11',
        name: '同步分行',
        description: '报告改进措施：增加备用窗口、推广线上业务',
        status: 'completed',
        result: '分行已采纳改进建议，并在全行通报。',
        screenshots: [],
        completedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        operator: '李明'
      },
      {
        id: 's12',
        name: '完成回访',
        description: '二次回访确认满意度',
        status: 'completed',
        result: '客户满意度5分，表示会继续关注和支持我行。',
        screenshots: [],
        completedAt: new Date(Date.now() - 3600000 * 10).toISOString(),
        operator: '李明'
      }
    ],
    escalation: {
      escalated: false
    }
  },
  {
    id: 't4',
    hotwordId: '4',
    hotword: '信用卡降额',
    level: 'medium',
    branch: '信用卡中心',
    customerName: '陈先生',
    customerPhone: '137****6666',
    status: 'processing',
    description: '客户信用卡额度从10万降至5万，质疑银行评估标准，要求恢复额度。',
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    deadline: new Date(Date.now() + 3600000 * 30).toISOString(),
    operator: '孙伟（信用卡中心客服主管）',
    steps: [
      {
        id: 's13',
        name: '核实事实',
        description: '查询客户用卡记录、征信情况、降额原因',
        status: 'completed',
        result: '客户近3个月有多笔大额套现嫌疑交易，触发风险预警降额。客户征信无逾期记录。',
        screenshots: [],
        completedAt: new Date(Date.now() - 3600000 * 14).toISOString(),
        operator: '孙伟'
      },
      {
        id: 's14',
        name: '联系客户',
        description: '联系客户说明情况，要求提供消费凭证',
        status: 'in_progress',
        result: '已联系客户，要求提供近3个月大额消费凭证，客户正在准备中。',
        screenshots: [],
        completedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
        operator: '孙伟'
      },
      {
        id: 's15',
        name: '同步分行',
        description: '若客户提供有效凭证，评估是否恢复额度',
        status: 'pending',
        result: '',
        screenshots: [],
        operator: ''
      },
      {
        id: 's16',
        name: '完成回访',
        description: '最终处理结果告知客户',
        status: 'pending',
        result: '',
        screenshots: [],
        operator: ''
      }
    ],
    escalation: {
      escalated: false
    }
  },
  {
    id: 't5',
    hotwordId: '7',
    hotword: '服务态度',
    level: 'medium',
    branch: '昌平支行',
    customerName: '刘女士',
    customerPhone: '135****9999',
    status: 'pending',
    description: '客户投诉柜台人员态度不好，办理业务期间被忽视长达10分钟。',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    deadline: new Date(Date.now() + 3600000 * 20).toISOString(),
    operator: '周杰（昌平支行副行长）',
    steps: [
      {
        id: 's17',
        name: '核实事实',
        description: '调取监控录像，询问当事柜员',
        status: 'pending',
        result: '',
        screenshots: [],
        operator: ''
      },
      {
        id: 's18',
        name: '联系客户',
        description: '电话致歉，了解具体情况',
        status: 'pending',
        result: '',
        screenshots: [],
        operator: ''
      },
      {
        id: 's19',
        name: '同步分行',
        description: '对当事柜员进行批评教育，纳入绩效考核',
        status: 'pending',
        result: '',
        screenshots: [],
        operator: ''
      },
      {
        id: 's20',
        name: '完成回访',
        description: '回访客户确认处理结果',
        status: 'pending',
        result: '',
        screenshots: [],
        operator: ''
      }
    ],
    escalation: {
      escalated: false
    }
  }
];
