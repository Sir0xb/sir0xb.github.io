# Boliball 第一版规格（SPEC v1）

> 状态：本地预览已完成，**未推送、未部署**。部署目标（根域名替换 vs 子域名 ball.boliball.com）待主人确认预览后再定。
> 旧站备份：GitHub 分支 `archive/nearlight-2026-12-05` + 本地存档（见文末）。

## 1. 产品定位

- **Boliball**：面向海外用户的英文「玻璃球决策球」——Magic 8 Ball 的换代版。
  卖点不是算得准，而是帮人结束纠结：选择困难、情绪安慰、社交分享、每日仪式感。
- **品牌红线**：
  - 只用 Boliball 品牌名；**严禁使用 "Magic 8 Ball" 名称**（Mattel 注册商标）。
  - **不得照搬黑 8 号球 + 蓝色三角窗外观**（三维商标）。视觉为透明玻璃球 + 紫/青渐变高光。
  - 全站口径 entertainment / decision toy，不写 prediction / fortune-telling service 类措辞（收款通道 AUP 敏感）。

## 2. 第一版范围（已实现）

单页、零构建、原生 HTML/CSS/JS（单文件 `index.html`），静态服务器可直接跑。

| 功能 | 说明 |
|---|---|
| 玻璃球主视觉 | CSS 绘制玻璃球（紫/青渐变、高光、底座），点击或按钮触发摇动动画，答案在球内浮现 |
| 摇一摇 | 手机 devicemotion，需用户点按钮授权（iOS requestPermission），加速度阈值触发 |
| 模式 ① Yes/No | 可选输入问题，从当前人格答案池随机抽一条 |
| 模式 ② Either/Or | 输入两个选项，球随机选一个并附一句理由 |
| 模式 ③ Daily 今日球 | 以日期为种子（FNV 哈希），同一天同一人格答案固定；次日自动换 |
| 双人格 | Sassy（毒舌，默认）/ Gentle（温柔）可切换；每人格 × 每模式答案池 ≥12 条（Yes/No 14、理由 12、Daily 14） |
| 安全拦截 | 医疗 / 投资 / 自伤关键词命中时不给运势答案，只显示正经求助建议（自伤含 988 与 findahelpline.org） |
| 分享卡 | Canvas 生成 1080×1080 PNG（问题+答案+Boliball 字样），可下载 |
| 统计 | 沿用自建 GoatCounter（stats.boliball.com），与 Nearlight 同款接入；仅 boliball.com / www.boliball.com 域名触发，本地预览不计数 |
| 免责 | 页脚 entertainment only 声明 |

### GoatCounter 事件清单

| 事件 path | 触发点 |
|---|---|
| （页面浏览） | count.js 按 pathname 自动计数 |
| `ball-shake` | 每次摇球（含点按、按钮、真摇） |
| `mode-switch` | 切换模式 tab |
| `daily-ball` | 每日球答案展示时 |
| `share-card` | 生成分享卡时 |

事件调用规范：`window.goatcounter.count({path, title, event:true, no_session:true})`，与 Nearlight 播客事件同一写法（经 `window.boliTrack` 包装，统计脚本未就绪时延迟重试一次）。

## 3. 验证指标（上线后观察）

第一版只验证需求是否成立，三项指标过其二即值得往深做：

1. **人均摇球 ≥ 3 次**（GoatCounter `ball-shake` 事件数 ÷ 独立访客数）
2. **分享率 ≥ 3%**（`share-card` 事件数 ÷ 独立访客数）
3. **每日球次日回访**：有访客第二天回来摇每日球（结合 `daily-ball` 事件与回访访客观察）

样本不足一周不下结论、不改方向（沿用既定复盘节奏）。

## 4. 后续阶段（不在第一版范围）

- **阶段 2（AI 深度解读 + 收费）**：迁 Cloudflare Pages + Workers + D1。
  AI 的 API 密钥只放后端 Workers，绝不进前端；D1 记录付费额度与提问次数。
  付费第一形态为**次数包**（如 $2.99 / 10 次 AI 深度解读，webhook 回调记额度），不做订阅。
- **收款**：Creem 为中国个人主体首选候选（接入前须先邮件向客服书面确认品类）；
  PayPal 为验证期起点/备用（措辞全程 entertainment / decision toy）；Paddle、Lemon Squeezy 已排除。
- **X 运营**：网站立起来后由主人新注册干净 X 号再交接，Premium 以运营成绩为条件（粉丝破 1000 或单条破 10 万浏览）。

## 5. 验收清单

- [x] 备份分支 `archive/nearlight-2026-12-05` 已建，sha 与 master HEAD 一致
- [x] Nearlight 本地存档完成（路径见文末）
- [x] 玻璃球视觉为紫/青玻璃质感，无黑球白 8、无蓝三角窗元素
- [x] 三模式可切换且均可出答案；Daily 同日同人格多次摇结果一致
- [x] 双人格各模式答案池 ≥12 条
- [x] 安全关键词（自伤/医疗/投资）命中时只出求助建议文案
- [x] 分享卡可生成并下载 PNG，含 Boliball 字样
- [x] 页脚含 entertainment only 免责
- [x] GoatCounter 脚本按 Nearlight 同款接入，本地 hostname 不触发计数
- [x] 本地静态服务器冒烟测试通过（见文末记录）
- [ ] 主人确认预览
- [ ] 部署目标拍板（根域名 / 子域名）后推送上线

## 6. 本次执行记录（2026-12-05）

- 备份分支：`archive/nearlight-2026-12-05` → sha `6115e8acaabc00970fded7dcf434da83e765fb58`（与 master HEAD 一致，读回验证通过；令牌写权限由此确认可用）
- 本地存档：`~/workspace/goals/boliball-ai-decision-ball/hidden_files/nearlight-backup/`（git clone --depth 1 master，共 368M；克隆 HEAD 同为 `6115e8ac…`，三方 sha 一致）
- 本地预览目录：`~/workspace/boliball-v1/`（index.html + SPEC.md）
- 冒烟测试（2026-12-05，python3 -m http.server 8931 + curl）：
  - `GET /index.html` → HTTP 200，23,768 字节
  - 关键字符串检查全过：`Boliball`、`goatcounter`、`stats.boliball.com`、`entertainment purposes only`（免责）、事件名 `ball-shake` / `mode-switch` / `share-card` / `daily-ball`、`devicemotion`、自伤求助文案中的 `988`
  - 两段内联 JS 经 `node --check` 语法检查通过
