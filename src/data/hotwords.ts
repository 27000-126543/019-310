import type { HotWord } from '@/types';

export const hotwordsData: HotWord[] = [
  {
    id: '1',
    keyword: '提前还款',
    count: 186,
    level: 'high',
    sources: { service: 82, social: 64, forum: 40 },
    trend: 'up',
    growthRate: 35.2,
    relatedBranches: ['朝阳支行', '海淀支行', '西城支行'],
    summary: '近24小时内有大量客户咨询提前还房贷相关问题，部分客户反映预约排队时间过长，违约金计算方式不透明。社交平台出现多篇讨论帖，已有本地财经博主转发。',
    customerDemand: '1. 希望提前还款预约周期缩短至1周内；2. 明确违约金计算标准；3. 开通线上提前还款通道。',
    suggestedResponse: '尊敬的客户您好，关于提前还款问题：1. 我行正加快系统升级，预计下月开通线上预约通道；2. 违约金按贷款合同约定执行，具体可联系贷款经理查询；3. 目前预约周期约为2-3周，我们会尽力为您安排。如有疑问可拨打955XX咨询。',
    originalPosts: [
      {
        id: 'p1',
        source: 'social',
        title: '提前还贷排队要等2个月？',
        content: '去银行申请提前还房贷，结果说要排队等2个月，这合理吗？有没有同样情况的朋友？',
        branch: '朝阳支行',
        time: new Date(Date.now() - 3600000 * 2).toISOString(),
        author: '购房者小王'
      },
      {
        id: 'p2',
        source: 'forum',
        title: '提前还款违约金怎么算',
        content: '贷款50万，已还3年，现在提前还需要多少违约金？银行说按剩余本金的1%收，对吗？',
        branch: '海淀支行',
        time: new Date(Date.now() - 3600000 * 5).toISOString(),
        author: '老用户001'
      },
      {
        id: 'p3',
        source: 'service',
        title: '客服投诉工单',
        content: '客户来电投诉：提前还款申请提交3周未有进展，要求尽快处理并给出明确时间。',
        branch: '西城支行',
        time: new Date(Date.now() - 3600000 * 8).toISOString(),
        author: '客服工单系统'
      }
    ],
    updatedAt: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: '2',
    keyword: '理财亏损',
    count: 142,
    level: 'high',
    sources: { service: 56, social: 52, forum: 34 },
    trend: 'up',
    growthRate: 28.6,
    relatedBranches: ['东城支行', '丰台支行'],
    summary: '多款R2级理财产品出现净值回撤，部分老年客户情绪激动，在网点现场与理财经理发生争执。社交平台已有短视频传播，播放量破万。',
    customerDemand: '1. 对理财产品亏损做出解释；2. 要求赎回免手续费；3. 部分客户要求赔偿损失。',
    suggestedResponse: '尊敬的客户您好，近期受市场波动影响，部分理财产品净值出现短期调整。我行理财产品均严格按照监管要求运作，净值波动属于正常市场现象。建议您理性看待短期波动，如需赎回可通过手机银行办理，持有满30天免赎回费。如需详细产品咨询，可预约专属理财经理为您服务。',
    originalPosts: [
      {
        id: 'p4',
        source: 'social',
        title: '银行理财也亏了！',
        content: '在XX银行买的稳健型理财，居然亏了2万！这可是养老钱啊，大家千万别买了！',
        branch: '东城支行',
        time: new Date(Date.now() - 3600000 * 4).toISOString(),
        author: '退休阿姨'
      },
      {
        id: 'p5',
        source: 'service',
        title: '现场投诉记录',
        content: '客户在网点情绪激动，称购买的理财亏损严重，要求见行长处理。',
        branch: '丰台支行',
        time: new Date(Date.now() - 3600000 * 6).toISOString(),
        author: '网点登记'
      }
    ],
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: '3',
    keyword: '排队太久',
    count: 98,
    level: 'medium',
    sources: { service: 62, social: 20, forum: 16 },
    trend: 'stable',
    growthRate: 5.3,
    relatedBranches: ['朝阳支行', '通州支行'],
    summary: '多个网点反馈客户排队时间超过1小时，主要集中在工作日上午。部分客户拍摄网点人多的视频发朋友圈。',
    customerDemand: '1. 增加服务窗口；2. 优化叫号系统；3. 推广线上业务办理。',
    suggestedResponse: '尊敬的客户您好，感谢您的反馈！我们已关注到部分网点排队时间较长的问题，正采取以下措施：1. 高峰期增开临时窗口；2. 优化叫号系统，支持远程预约；3. 建议您优先使用手机银行办理业务，常用功能均可线上完成。不便之处敬请谅解！',
    originalPosts: [
      {
        id: 'p6',
        source: 'forum',
        title: 'XX银行朝阳支行人太多了',
        content: '取号前面还有50个人，这要等到什么时候？就不能多开几个窗口吗？',
        branch: '朝阳支行',
        time: new Date(Date.now() - 3600000 * 12).toISOString(),
        author: '上班族小李'
      }
    ],
    updatedAt: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: '4',
    keyword: '信用卡降额',
    count: 76,
    level: 'medium',
    sources: { service: 34, social: 28, forum: 14 },
    trend: 'up',
    growthRate: 18.9,
    relatedBranches: ['信用卡中心', '海淀支行'],
    summary: '部分信用卡客户额度被突然降低，客户质疑银行评估标准，在多个持卡人论坛讨论。',
    customerDemand: '1. 恢复原有额度；2. 说明降额原因；3. 提供额度恢复渠道。',
    suggestedResponse: '尊敬的客户您好，信用卡额度调整是银行根据客户综合资信情况及用卡行为进行的常规管理。如您对额度调整有疑问，可拨打信用卡客服热线400-XXXX-XXXX咨询，或携带相关证明材料到网点申请重新评估。',
    originalPosts: [
      {
        id: 'p7',
        source: 'social',
        title: '信用卡突然被降额5万',
        content: '用了5年的信用卡，一直按时还款，今天突然收到短信额度从10万降到5万，这是什么操作？',
        branch: '信用卡中心',
        time: new Date(Date.now() - 3600000 * 10).toISOString(),
        author: '卡友老张'
      }
    ],
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: '5',
    keyword: 'ATM故障',
    count: 45,
    level: 'low',
    sources: { service: 30, social: 8, forum: 7 },
    trend: 'down',
    growthRate: -10.2,
    relatedBranches: ['石景山支行'],
    summary: '个别网点ATM机出现吞卡、不出钞情况，已及时处理，舆情呈下降趋势。',
    customerDemand: '1. 尽快取回被吞卡片；2. 核实账户资金安全；3. 赔偿往返交通费用。',
    suggestedResponse: '尊敬的客户您好，给您带来不便我们深表歉意！ATM吞卡后，请您持身份证到网点领卡，一般3个工作日内可取。如涉及资金问题，请立即拨打客服热线955XX，我们会第一时间为您核实处理。',
    originalPosts: [
      {
        id: 'p8',
        source: 'service',
        title: 'ATM吞卡投诉',
        content: 'ATM机取款时吞卡，客户要求当天取卡，已安抚并告知流程。',
        branch: '石景山支行',
        time: new Date(Date.now() - 3600000 * 16).toISOString(),
        author: '客服工单'
      }
    ],
    updatedAt: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: '6',
    keyword: '手机银行闪退',
    count: 38,
    level: 'low',
    sources: { service: 22, social: 10, forum: 6 },
    trend: 'stable',
    growthRate: 2.1,
    relatedBranches: ['电子银行部'],
    summary: '部分安卓用户反馈手机银行更新后闪退，技术部门已定位问题并发布修复版本。',
    customerDemand: '1. 尽快修复闪退问题；2. 保证线上交易安全；3. 补偿影响使用的损失。',
    suggestedResponse: '尊敬的客户您好，关于部分机型闪退问题，我们已在最新版本中修复，请您在应用商店更新至最新版本。如仍有问题，请联系在线客服反馈。给您带来不便，敬请谅解！',
    originalPosts: [
      {
        id: 'p9',
        source: 'forum',
        title: '手机银行更新后进不去了',
        content: '今天更新了手机银行，打开就闪退，小米手机，有没有同样问题的？',
        branch: '电子银行部',
        time: new Date(Date.now() - 3600000 * 20).toISOString(),
        author: '米粉用户'
      }
    ],
    updatedAt: new Date(Date.now() - 3600000 * 6).toISOString()
  },
  {
    id: '7',
    keyword: '服务态度',
    count: 52,
    level: 'medium',
    sources: { service: 38, social: 8, forum: 6 },
    trend: 'stable',
    growthRate: 3.5,
    relatedBranches: ['朝阳支行', '昌平支行'],
    summary: '多起客户投诉网点工作人员服务态度问题，包括回答不耐烦、业务不熟练等。',
    customerDemand: '1. 当事人道歉；2. 加强员工培训；3. 给出改进措施。',
    suggestedResponse: '尊敬的客户您好，非常抱歉给您带来了不好的服务体验！我们已记录您的反馈，并将对相关人员进行谈话教育和业务培训。我们会持续提升服务质量，欢迎您继续监督！',
    originalPosts: [
      {
        id: 'p10',
        source: 'service',
        title: '服务态度投诉',
        content: '客户称柜台人员业务不熟练，办理一笔业务等了40分钟，且态度不好。',
        branch: '昌平支行',
        time: new Date(Date.now() - 3600000 * 14).toISOString(),
        author: '客服工单'
      }
    ],
    updatedAt: new Date(Date.now() - 3600000 * 7).toISOString()
  },
  {
    id: '8',
    keyword: '存款利率',
    count: 64,
    level: 'low',
    sources: { service: 40, social: 15, forum: 9 },
    trend: 'stable',
    growthRate: 1.2,
    relatedBranches: ['全市各网点'],
    summary: '客户咨询存款利率下调相关问题，多为咨询性质，未出现负面情绪。',
    customerDemand: '1. 了解最新存款利率；2. 推荐收益较高的存款产品；3. 是否有进一步降息预期。',
    suggestedResponse: '尊敬的客户您好，目前我行存款利率严格执行国家政策，最新利率可在官网或手机银行查询。如您追求稳健收益，可关注我行大额存单及结构性存款产品，具体可咨询理财经理。',
    originalPosts: [
      {
        id: 'p11',
        source: 'service',
        title: '存款利率咨询',
        content: '客户咨询3年期定期存款利率，表示货比三家。',
        branch: '海淀支行',
        time: new Date(Date.now() - 3600000 * 18).toISOString(),
        author: '客服工单'
      }
    ],
    updatedAt: new Date(Date.now() - 3600000 * 8).toISOString()
  }
];
