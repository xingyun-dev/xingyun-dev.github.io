module.exports = [
  //分页
  ['@vuepress-reco/vuepress-plugin-pagation', {
    perPage: 6  // 每页展示条数
  }],


//代码复制
["vuepress-plugin-code-copy", {
  align: 'top-right',
  successText: '复制成功',
  color: 'green'

  }
],
  //PWA    站点将具备离线访问能力，并且用户在访问站点时，如果有新内容可用，会弹出一个更新提示，用户可以选择刷新页面以查看最新内容。
  ['@vuepress/pwa', {
    serviceWorker: true,
    updatePopup: {
    message: "发现新内容可用",
    buttonText: "刷新"
    }
  }],

  // 处理复制操作
  // [
  //     'copyright',
  //     {
  //       noCopy: true, // 选中的文字将无法被复制
  //       minLength: 100, // 如果长度超过 100 个字符
  //     },
  //   ],

  //动态标题插件
  [
    'dynamic-title',
    {
      showIcon: '/img/favicon.ico',
      showText: '欢迎回来！',
      hideIcon: '/img/favicon.ico',
      hideText: '祝一路顺风！',
      recoverTime: 2000,
    },
  ],

  // //看板娘插件
  // [
  //   '@vuepress-reco/vuepress-plugin-kan-ban-niang',
  //   {
  //     theme: ['blackCat', 'whiteCat', 'haru1', 'haru2', 'haruto', 'koharu', 'izumi', 'shizuku', 'wanko', 'miku', 'z16']
  //   }
  // ],



  //全屏
  
  // [
  //   '@vuepress-reco/vuepress-plugin-screenfull',
  //     {
  //       // 可选配置
  //       showIcon: true, // 是否显示全屏图标
  //       position: 'top', // 全屏图标的位置
  //       text: '点击全屏', // 自定义全屏功能的文本提示
  //       events: ['click', 'dblclick'] // 指定全屏功能的触发事件
  //     }
  // ],


  
  // [
  //   //彩带背景 先安装在配置， npm install vuepress-plugin-ribbon --save
  //   "ribbon",
  //   {
  //     size: 90,     // width of the ribbon, default: 90
  //     opacity: 0.8, // opacity of the ribbon, default: 0.3
  //     zIndex: -1    // z-index property of the background, default: -1
  //   }
  // ],


  [
    '@vuepress-reco/loading-page',
    {
      text: 'Please wait...',
      bgColor: '#f0f0f0'
    }
  ],


]















