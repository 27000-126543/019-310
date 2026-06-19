export default defineAppConfig({
  pages: [
    'pages/radar/index',
    'pages/tasks/index',
    'pages/records/index',
    'pages/mine/index',
    'pages/detail/index',
    'pages/task-detail/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#1E40AF',
    navigationBarTitleText: '舆情预警',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F8FAFC'
  },
  tabBar: {
    color: '#94A3B8',
    selectedColor: '#1E40AF',
    backgroundColor: '#FFFFFF',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/radar/index',
        text: '热词雷达'
      },
      {
        pagePath: 'pages/tasks/index',
        text: '处置清单'
      },
      {
        pagePath: 'pages/records/index',
        text: '回访记录'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
})
