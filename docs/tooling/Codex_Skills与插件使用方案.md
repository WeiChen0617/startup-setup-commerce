# Codex Skills 与插件使用方案

> 状态：项目工具建议  
> 记录日期：2026-06-24  
> 目标：让商业探索、产品设计、工程实施和上线运营使用互补而不冲突的 Codex 能力

## 1. 使用原则

Skill 和 Plugin 不以数量取胜。项目采用以下分工：

- **一个工程流程框架**：负责需求、计划、测试、调试和评审。
- **项目专属 Skill**：保存商业规则、领域模型和 AWS 技术约束。
- **专业能力 Skill**：处理前端、设计、支付、安全、文档和数据分析。
- **连接器 Plugin**：连接 GitHub、Notion、Stripe、Figma、Sentry 等外部系统。

Superpowers 作为唯一的强流程框架，不再叠加其他会强制规划、任务拆分或自主循环的框架，避免规则冲突和过度流程化。

## 2. 推荐能力清单

### 2.1 核心工程流程

#### Superpowers

用途：

- `brainstorming`：编码前澄清目标和设计。
- `writing-plans`：把方案拆成可验证任务。
- `test-driven-development`：为订单、支付和履约建立测试纪律。
- `systematic-debugging`：按根因流程处理复杂故障。
- `verification-before-completion`：完成前运行真实验证。
- `requesting-code-review`：阶段性检查规格和代码质量。
- `using-git-worktrees`：需要并行开发时隔离工作区。

适用阶段：从正式搭建工程开始长期使用。

注意：Superpowers 会强化设计确认、计划和测试流程。商业定性探索阶段可以保留弹性，进入支付和订单开发后应严格执行。

来源：[Superpowers](https://github.com/obra/superpowers)

### 2.2 Web 应用实施

#### Build Web Apps

用途：

- Next.js / React 实现。
- shadcn/ui 组件规范。
- 前端测试和调试。
- 浏览器验证。
- Stripe 与 PostgreSQL 相关前端实践。

适用阶段：2C、2B 前端工程搭建和页面实现。

来源：[OpenAI Build Web Apps Plugin](https://github.com/openai/plugins/tree/main/plugins/build-web-apps)

#### Browser

用途：

- 验证场景热点位置。
- 检查商品抽屉、购物车和结账流程。
- 检查移动端和桌面端布局。
- 对本地开发环境进行点击、输入、截图和回归验证。

适用阶段：每次重要前端修改之后。

当前状态：当前 Codex 环境已可使用。

#### Imagegen

用途：

- 生成英国远程办公场景。
- 生成学生宿舍和学习桌场景。
- 制作可用于热点交互的真实场景主图。
- 生成营销或方案说明所需视觉素材。

适用阶段：场景内容生产和 2C 视觉设计。

当前状态：当前 Codex 环境已可使用。

### 2.3 设计系统

#### Figma

用途：

- 创建 2C、2B 页面设计。
- 从 Figma 设计实现代码。
- 建立可复用组件库和设计系统规则。
- 保持设计稿与实现的一致性。

适用条件：开始形成稳定品牌视觉，或需要与设计人员协作。

来源：[OpenAI Figma Plugin](https://github.com/openai/plugins/tree/main/plugins/figma)

### 2.4 支付与安全

#### Stripe

用途：

- Checkout 集成。
- Webhook 签名和幂等处理。
- 退款、支付状态和版本升级检查。
- 支付相关最佳实践。

适用阶段：接入支付前启用，并在 Stripe API 升级时继续使用。

来源：[OpenAI Stripe Plugin](https://github.com/openai/plugins/tree/main/plugins/stripe)

#### Codex Security

用途：

- 威胁建模。
- 全仓库安全扫描。
- PR 或分支差异安全审查。
- 修复和验证安全问题。
- 分析攻击路径。

重点覆盖：

- 2B 权限越权。
- Stripe Webhook 伪造与重放。
- 客户地址和订单数据泄露。
- AWS IAM 权限过大。
- 供应商密钥泄露。
- 后台导出和退款操作审计。

适用阶段：支付和后台权限完成后、首次上线前、重要发布前。

来源：[OpenAI Codex Security Plugin](https://github.com/openai/plugins/tree/main/plugins/codex-security)

### 2.5 研发协作与上线运营

#### GitHub

用途：

- 创建和审查 PR。
- 处理 Review 意见。
- 排查 GitHub Actions 失败。
- 提交并发布经过确认的变更。

适用阶段：代码进入 Git 仓库后长期使用。

当前状态：当前 Codex 环境已可使用。

来源：[OpenAI GitHub Plugin](https://github.com/openai/plugins/tree/main/plugins/github)

#### Sentry

用途：

- 检查生产异常。
- 分析支付、履约和前端错误事件。
- 聚合同类问题并辅助定位影响范围。

适用阶段：Staging 环境开始接入，上线后长期使用。

来源：[OpenAI Sentry Plugin](https://github.com/openai/plugins/tree/main/plugins/sentry)

#### Notion

用途：

- 将规格转成实施计划和任务。
- 沉淀商业与架构决策。
- 准备合伙人会议材料。
- 记录讨论结果和待验证假设。

适用条件：团队正式使用 Notion 管理项目时启用；不使用 Notion 时继续以仓库 Markdown 为事实来源。

当前状态：当前 Codex 环境已可使用。

来源：[OpenAI Notion Plugin](https://github.com/openai/plugins/tree/main/plugins/notion)

### 2.6 商业材料与数据

当前环境还可以直接使用：

| Skill | 用途 |
|-------|------|
| Spreadsheets | SKU、供应商、毛利、物流和退款率模型 |
| Documents | 商业方案、技术方案和运营手册 |
| Presentations | 合伙人演示、阶段汇报和融资材料 |
| PDF | 阅读和校验供应商、合规或平台 PDF 文件 |

## 3. 分阶段采用

### 当前规划阶段

- Superpowers：用于重要功能设计和计划收敛。
- Spreadsheets：建立选品和单位经济模型。
- Documents / Presentations：完善合伙人材料。
- Notion：仅在团队决定使用后接入。

### 工程搭建阶段

- Superpowers。
- Build Web Apps。
- GitHub。
- Browser。
- 项目专属 Skills。

### 场景体验设计阶段

- Imagegen。
- Figma。
- Browser。
- Build Web Apps。

### 支付与履约阶段

- Stripe。
- Codex Security。
- Superpowers 的 TDD、调试和完成验证能力。

### Staging 与生产阶段

- Sentry。
- GitHub CI。
- Codex Security 差异扫描。
- Browser 关键流程回归。

## 4. 建议创建的项目专属 Skills

### 4.1 `solution-commerce-domain`

保存长期稳定的业务认知：

- 英国远程办公和学生目标市场。
- 场景、热点、场景物品、SPU、SKU 的关系。
- 解决方案组合与普通商品货架的区别。
- Joybuy 人工履约和 1688/妙手自动履约。
- 订单、子订单、多包裹、退款和售后状态。
- 高风险商品进入候选项目而非默认销售。
- 2C、2B 和后端的职责边界。

建议触发场景：产品设计、领域建模、API 设计、业务文档校验。

### 4.2 `aws-commerce-platform`

保存当前 AWS 工程基线：

- `eu-west-2` 默认区域。
- Amplify Hosting、ECS Fargate、ALB。
- Aurora PostgreSQL Serverless v2 + Prisma。
- SQS + DLQ + EventBridge Scheduler。
- API 与 Worker 共仓库、共镜像、不同入口。
- Cognito、S3、CloudFront、SES、Secrets Manager。
- CDK 环境结构和命名规则。
- IAM 最小权限、幂等、审计和可观测性检查表。
- 允许适度固定成本，以减少未来重构成本。

建议触发场景：基础设施设计、CDK 修改、部署、成本复核和架构评审。

这两个 Skill 可以使用当前已经安装的 `skill-creator` 创建。领域 Skill 和工程 Skill 分开，避免任何业务规则修改都触发完整 AWS 指南。

## 5. 能力边界与避免重叠

- Superpowers 是唯一强流程框架。
- Build Web Apps 负责实现规范，不负责项目商业决策。
- Browser 负责真实 UI 验证，不替代单元和集成测试。
- Stripe 负责支付专业能力，不替代后端订单状态机设计。
- Codex Security 是安全发布门禁，不替代日常代码评审。
- CodeRabbit 与 Superpowers/GitHub Review 有重叠，暂时后置。
- CircleCI 与计划使用的 GitHub Actions 重叠，暂时不引入。
- Vercel、Cloudflare 等部署插件与当前 AWS 方案不一致，除非部署决策变化，否则不作为核心工具。

## 6. 推荐的最小组合

第一批：

```text
Superpowers
Build Web Apps
Browser
GitHub
solution-commerce-domain
aws-commerce-platform
```

支付开发前增加：

```text
Stripe
Codex Security
```

上线前后增加：

```text
Sentry
```

Figma、Notion、Documents、Presentations、Spreadsheets 和 Imagegen 根据对应工作发生时调用，不需要成为所有任务的默认流程。

## 7. 安装与更新记录

插件实际可用性以 Codex App 的 Plugins 面板为准。安装或升级后，应在本节记录：

| 日期 | Plugin / Skill | 版本或来源 | 用途 | 状态 |
|------|----------------|------------|------|------|
| 2026-06-24 | Browser | 当前 Codex 环境 | 前端验证 | 可用 |
| 2026-06-24 | Imagegen | 当前 Codex 环境 | 场景素材 | 可用 |
| 2026-06-24 | GitHub | Codex official marketplace (`ae48be50`) | 代码协作 | 已安装并启用 |
| 2026-06-24 | Superpowers | Codex official marketplace / 5.1.3 | 工程流程 | 已安装并启用；新线程加载 |
| 2026-06-24 | Notion | OpenAI Plugin | 知识与计划 | 可用 |
| 2026-06-24 | Skill Creator | 当前 Codex 环境 | 创建项目专属 Skill | 可用 |
| 待安装 | Build Web Apps | OpenAI Plugin | Web 应用实施 | 待确认 |
| 待安装 | Stripe | OpenAI Plugin | 支付 | 待确认 |
| 待安装 | Codex Security | OpenAI Plugin | 安全 | 待确认 |
| 待安装 | Figma | OpenAI Plugin | 设计系统 | 按需 |
| 待安装 | Sentry | OpenAI Plugin | 生产排障 | 上线前 |
