// Bilingual pairs are [English, 简体中文]. Files in this repository are public.
window.portfolio = {
  name: "Kingsley Liu",
  fullName: ["Chenrui (Kingsley) Liu", "刘宸睿 · Kingsley Liu"],
  email: "Kingsleyliu518@gmail.com",
  social: {
    LinkedIn: "https://ca.linkedin.com/in/chenrui-kingsley-liu-003aa9435",
    GitHub: "https://github.com/Kings1ey17"
  },
  phone: "+1 778 998 8518",
  resume: "assets/Kingsley_Liu_Resume.pdf",
  objects: [
    {
      id: "photo", name: ["UBC Vancouver photo", "温哥华 UBC 拍立得"],
      title: ["UBC Vancouver", "UBC 温哥华校区"],
      note: ["I study commerce at UBC on the Pacific coast. I expect to graduate in 2030.", "我在太平洋边的 UBC 读商科，预计 2030 年毕业。"],
      target: "#experience", action: ["My experience", "我的经历"]
    },
    {
      id: "travel", name: ["Suitcase", "旅行箱"],
      title: ["Travelling", "旅行足迹"],
      note: ["Seven stops from my travel map. Tokyo, Osaka, Kyoto, Los Angeles, San Francisco, Melbourne and Sydney.", "旅行地图上的七站。东京、大阪、京都、洛杉矶、旧金山、墨尔本和悉尼。"]
    },
    {
      id: "calculator", name: ["Calculator", "计算器"],
      title: ["56,707", "56,707"],
      note: ["Daily observations I used to test a pricing model for 392 convertible bonds.", "我用 392 只可转债的 56,707 条日度数据，检验定价模型。"],
      target: "bonds", action: ["See the research", "查看研究"]
    },
    {
      id: "keys", name: ["WASD keycaps", "WASD 键帽"],
      title: ["SIDE COMMS", "SIDE COMMS"],
      note: ["“Window” or “VIP”? I built a map so teammates can speak the same language.", "队友说的 Window 就是 VIP 吗？我做了一张双语报点地图。"],
      target: "comms", action: ["See the project", "查看项目"]
    },
    {
      id: "cycling", name: ["Road bike", "公路自行车"],
      title: ["Cycling", "骑行"],
      note: ["Off the screen, I’m into cycling. Know a good route around Vancouver? I’d love to hear about it.", "离开屏幕，我也喜欢骑行。你有喜欢的温哥华骑行路线吗？欢迎推荐给我。"],
      target: "#connect", action: ["Share a route", "推荐路线"]
    },
    {
      id: "resume", name: ["Download résumé (PDF)", "下载简历（PDF）"]
    },
    {
      id: "golf", name: ["Golf ball", "高尔夫球"],
      title: ["Fairway Club", "Fairway Club"],
      note: ["Where can we play before it rains? I built a golf planner for Metro Vancouver.", "下雨前，还能去哪儿打一场？我为大温球友做了约球工具。"],
      target: "fairway", action: ["See the project", "查看项目"]
    }
  ],

  // First in this list = first on the page. 'product' and 'research' drive the filters.
  projects: [
    {
      id: "fairway", type: "product", title: ["Fairway Club", "Fairway Club"],
      subtitle: ["A golf planner for Metro Vancouver", "为大温球友设计的约球工具"],
      question: ["Where can we get a round in before the rain?", "下雨之前，还能去哪儿打一场？"],
      copy: [
        ["Planning a round in Vancouver meant checking the forecast, comparing courses and finding a group. I built Fairway Club to keep those decisions together.", "在温哥华约球，得先看天气，再找球场、凑球友。我做了 Fairway Club，把这几件事放到一起。"],
        ["Pick a date and compare rainfall by area. The directory separates 71 course routes from 8 practice facilities, so a search for a round won’t send you to a driving range. Your date and course carry through to the group invitation.", "先定日期，再看各区降雨。我把 71 条球场路线和 8 处练习设施分开整理，想下场的人就不会误选练习场。选定的时间和球场会自动带到组局邀请里。"]
      ],
      media: "assets/fairway-poster.webp", video: "assets/fairway-walkthrough.mp4",
      caption: ["18-second walkthrough · Daily forecast and local rainfall", "18 秒实机演示 · 每日天气和分区降雨"],
      links: [{name:["Source on GitHub","GitHub 源码"],url:"https://github.com/Kings1ey17/fairway-club"}]
    },
    {
      id: "comms", type: "product", title: ["SIDE COMMS", "SIDE COMMS"],
      subtitle: ["Bilingual maps for CS2 and VALORANT", "CS2 与 VALORANT 双语报点地图"],
      question: ["When I hear “Window”, where should I look?", "队友说 Window 时，我该看哪里？"],
      copy: [
        ["On Mirage, English-speaking players say “Window” for the spot many Chinese players call “VIP”. A literal translation doesn’t help when you’re in the middle of a round.", "在 Mirage 上，英语玩家说的 Window，国内玩家常叫它 VIP。对局中只把 Window 翻译成「窗户」，队友还是不知道你在说哪里。"],
        ["I built a bilingual lookup tool that takes either term to the same pin. Players can search English, Chinese and spoken aliases across 9 CS2 maps and 13 VALORANT maps.", "我把两种叫法关联到同一个点位。玩家可以在 9 张 CS2 地图和 13 张 VALORANT 地图中，用中英文和口头简称找到对应的位置。"]
      ],
      media: "assets/mirage-window.webp",
      gallery: [
        {src:"assets/mirage-window.webp", name:"Mirage", alt:["Mirage map showing Window and VIP at the same location", "Mirage 地图上，Window 和 VIP 指向同一点位"]},
        {src:"assets/bind-hookah.webp", name:"Bind", alt:["Bind map showing the Hookah and B Window callout", "Bind 地图上的 Hookah 和 B 窗报点"]}
      ],
      links: [
        {name:["Try SIDE COMMS","体验 SIDE COMMS"],url:"https://kings1ey17.github.io/sidecomms/"},
        {name:["Source on GitHub","GitHub 源码"],url:"https://github.com/Kings1ey17/sidecomms"}
      ]
    },
    {
      id: "bonds", type: "research", title: ["Convertible bond pricing", "可转债定价"],
      subtitle: ["Modelling early redemption in Chinese markets", "中国市场的提前赎回条款与估值"],
      question: ["What is the right to call a bond early worth?", "发行人提前赎回的权利，值多少钱？"],
      copy: [
        ["A convertible bond lets the holder exchange debt for shares. An issuer’s right to redeem early can cut that choice short. I modelled that trade-off and checked the analytical solution with 10,000 simulated paths, each with 5,000 time steps.", "持有人可以把可转债换成股票，但发行人提前赎回可能缩短转股的时间。我把这项权利写进模型，用 10,000 条模拟路径检验解析解，每条路径包含 5,000 个时间步。"],
        ["I tested the model on 56,707 daily observations from 392 Chinese convertible bonds. Pricing error was 8.6% for my model and 5.6% for the Black–Scholes benchmark. The benchmark was closer to observed prices in this sample.", "我用 392 只中国可转债的 56,707 条日度数据做了检验。模型的定价误差为 8.6%，Black–Scholes 基准为 5.6%。在这组样本里，基准模型更接近市场价格。"]
      ],
      caption: ["Simulated paths for illustration · Independent research in progress", "图示为模拟路径 · 独立研究进行中"]
    },
    {
      id: "sentiment", type: "research", title: ["Apple & Xiaomi", "苹果与小米"],
      subtitle: ["Media sentiment and stock volatility", "媒体情绪与股价波动"],
      question: ["Whose reaction tracks the market more closely?", "新闻报道和社交讨论，谁与市场波动更同步？"],
      copy: [
        ["I compared six events for each company. For each event, I scored the tone of news coverage and social posts, then measured how closely those scores tracked the size of the stock price move.", "我为两家公司各选了六个事件，分别给新闻和社交媒体文本的情绪打分，再比较这些分数与股价变动幅度之间的相关性。"],
        ["For Xiaomi, social sentiment correlated more strongly with price moves (0.84) than news (0.69). For Apple, news had a slight edge (0.78 versus 0.71). With six events per company, these are patterns to investigate further. They don’t establish cause and effect.", "在小米的样本中，社交情绪与股价波动的相关性更强（0.84 对 0.69）。在苹果的样本中，新闻略高（0.78 对 0.71）。每家公司仅有六个事件，这些相关性还不能证明因果关系。"]
      ],
      caption: ["Pearson correlations · My AP Research paper, Table 2", "皮尔逊相关系数 · 我的 AP Research 论文，表 2"]
    }
  ],

  experience: [
    {title:["University of British Columbia", "不列颠哥伦比亚大学"], place:["Vancouver, BC", "加拿大 · 温哥华"],
     role:["Bachelor of Commerce", "商学学士在读"], date:["Sep 2026 – May 2030 (expected)", "2026 年 9 月至 2030 年 5 月（预计）"],
     detail:["I’m studying calculus, linear algebra, accounting and economics at UBC. I received the Outstanding International Student Award.", "我在 UBC 学习微积分、线性代数、会计与经济学，获得了 UBC 优秀国际学生奖（OIS）。"]},
    {title:["Convertible bond valuation", "可转债估值"], place:["Independent research", "独立研究"],
     role:["Quantitative researcher", "量化研究"],date:["Sep 2026 – Present", "2026 年 9 月至今"],
     detail:["I’m studying how early redemption affects convertible bond prices, testing analytical solutions with Monte Carlo simulation and market data.", "我研究提前赎回如何影响可转债价格，并通过蒙特卡洛模拟和市场数据检验解析解。"],project:"bonds"},
    {title:["Weifu ET Hydrogen Energy", "威孚氢能合资项目"], place:["Wuxi, China", "中国 · 无锡"],
     role:["Administration Management Intern Analyst", "行政管理分析实习生"],date:["Jul – Aug 2025", "2025 年 7 月至 8 月"],
     detail:["I updated financial models tracking project costs and capital allocation for a hydrogen joint venture. I also turned discussions with German partners into financial and operating briefs for management.", "我协助更新氢能合资项目的财务模型，跟踪项目成本和资本配置，并将与德国合作方的会议内容整理成供管理层使用的财务与经营简报。"]},
    {title:["Apple & Xiaomi", "苹果与小米"],place:["AP Research", "AP Research"],
     role:["Independent researcher", "独立研究"],date:["May – Aug 2024", "2024 年 5 月至 8 月"],
     detail:["I used VADER and a Chinese financial dictionary to compare news and social media sentiment around company announcements.", "我用 VADER 和中文金融词典，比较公司公告前后的新闻报道与社交媒体情绪。"], project:"sentiment"}
  ],
  conditions: [
    ["Good questions come first.", "先问一个好问题。"],
    ["We check our ideas against the numbers.", "用数据验证想法。"],
    ["We build things people actually use.", "做出有人愿意用的产品。"],
    ["There’s always more to learn.", "总有新东西值得学。"]
  ]
};
