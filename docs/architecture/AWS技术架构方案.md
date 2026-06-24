# AWS 技术架构方案

> 状态：当前推荐方案  
> 记录日期：2026-06-24  
> 适用范围：2C 场景化购物前台、2B 运营后台、统一后端与供应链自动化

## 1. 决策摘要

本项目不以“完全消除云服务固定成本”为目标，而是优化整体拥有成本：

- AWS 资源费用。
- 开发和调试时间。
- 运维与故障处理成本。
- 后续扩容、迁移和二次开发成本。
- 支付、订单和履约链路的可靠性风险。

当前推荐采用：

> **Amplify Hosting + ECS Fargate 模块化单体 + Aurora PostgreSQL + SQS + Fargate Worker + AWS CDK**

核心后端保持容器化，不为了按请求计费而改造成大量 Lambda。短期允许承担适度固定成本，换取稳定运行环境、成熟的数据库连接方式和更低的未来重构成本。

## 2. 总体架构

```mermaid
flowchart TD
    User["英国 2C 用户"] --> AmplifyC["Amplify Hosting / 2C Next.js"]
    Staff["运营与合伙人"] --> AmplifyB["Amplify Hosting / 2B Next.js"]
    AmplifyB --> Cognito["Amazon Cognito"]
    AmplifyC --> ALB["Application Load Balancer"]
    AmplifyB --> ALB
    Cognito --> ALB
    ALB --> API["NestJS API / ECS Fargate"]
    API --> Aurora["Aurora PostgreSQL Serverless v2"]
    API --> SQS["SQS 业务队列 + DLQ"]
    API --> S3["S3 + CloudFront"]
    API --> Stripe["Stripe"]
    SQS --> Worker["NestJS Worker / ECS Fargate"]
    SQS --> BrowserTask["临时 Fargate Task / 浏览器自动化"]
    Scheduler["EventBridge Scheduler"] --> SQS
    Worker --> Supplier["妙手 / Joybuy / 物流 / SES"]
    API --> Observability["CloudWatch + Sentry"]
    Worker --> Observability
```

## 3. 服务选型

| 能力 | 选型 | 当前取舍 |
|------|------|----------|
| 2C 前端 | Next.js + Amplify Hosting | 保留 SSR、SEO、预览环境和全球 CDN |
| 2B 前端 | Next.js + Amplify Hosting | 与 2C 保持同栈，独立应用和访问控制 |
| 核心 API | NestJS + Fastify + ECS Fargate | 避免 Lambda 冷启动、超时和框架适配成本 |
| 关系数据库 | Aurora PostgreSQL Serverless v2 | 保留关系建模、事务和未来扩缩容能力 |
| ORM | Prisma | 保留原技术选型，避免为 Data API 更换数据访问层 |
| 异步任务 | Amazon SQS + DLQ | 用 AWS 托管队列替代 Redis + BullMQ |
| 常驻 Worker | ECS Fargate | 运行履约、物流、通知和售后任务 |
| 浏览器自动化 | ECS Fargate RunTask | 承载 Puppeteer、供应商网页操作和长任务 |
| 定时任务 | EventBridge Scheduler | 处理物流轮询、超时检查和提醒 |
| 身份认证 | Amazon Cognito | 先覆盖 2B，2C 账户体系按业务需要开放 |
| 文件与图片 | S3 + CloudFront | 存储场景图、商品图、合规资料和导出文件 |
| 邮件 | Amazon SES | 发送订单、物流和售后交易邮件 |
| 密钥 | Secrets Manager / Parameter Store | 管理 Stripe、供应商和内部服务密钥 |
| 日志与监控 | CloudWatch + Sentry | 基础设施指标与应用异常分别覆盖 |
| 基础设施 | AWS CDK + TypeScript | 与应用统一语言，基础设施可以审查和复制 |
| 默认区域 | `eu-west-2` | 靠近英国目标用户，并集中主要业务数据 |

## 4. 应用部署模型

### 4.1 API 服务

- NestJS 保持模块化单体，不提前拆微服务。
- 使用 Docker 镜像部署到 ECS Fargate。
- 由 ALB 提供 HTTPS 入口、健康检查和流量转发。
- 第一阶段保持至少一个运行实例，订单增长后再配置水平扩缩容。
- API 只负责同步校验、事务写入和任务投递，不在请求内执行长时间履约。

### 4.2 Worker 服务

API 与 Worker 使用同一个代码仓库和基础镜像，但具有不同启动入口：

```text
API:    node dist/main.js
Worker: node dist/worker.js
```

这样可以共享：

- 领域模型。
- Prisma Schema。
- 供应商适配器。
- 日志、配置和错误处理。
- 幂等与审计基础设施。

以后需要扩容时，API 和 Worker 可以独立调整任务数量，而不需要重写应用。

### 4.3 临时自动化任务

涉及浏览器、长时间等待或较大内存的任务使用独立 Fargate RunTask：

- 供应商网页自动化。
- 无稳定 API 的后台操作。
- 批量商品或物流同步。
- 大文件导入导出。

任务结果必须回写数据库，并保留原始响应、截图或错误证据，不能只依赖进程日志。

## 5. 数据与交易原则

- Aurora PostgreSQL 是订单、支付、履约和售后的唯一事实来源。
- Prisma Migration 负责数据库结构演进。
- 支付、订单、退款和状态迁移必须使用数据库事务。
- Stripe Webhook 必须校验签名，并基于 Stripe Event ID 幂等。
- 第三方推单基于内部任务 ID 和订单 ID 幂等。
- 所有关键状态变化写入状态历史和审计日志。
- 外部系统原始 payload 需要保存，便于争议和故障排查。

生产环境不以数据库自动暂停为默认目标。开发和临时环境可以使用更激进的缩容策略，生产环境优先保障结账与订单查询的稳定响应。

## 6. 队列设计

第一阶段建议至少建立以下队列：

| 队列 | 用途 |
|------|------|
| `fulfillment` | 妙手推单、Joybuy 人工任务生成、供应商履约 |
| `shipment-sync` | 物流轮询和多包裹状态同步 |
| `notification` | 订单、发货、售后邮件 |
| `after-sales` | 退款、退货、补发和人工复核 |

每个队列必须具备：

- 明确的消息版本。
- 幂等键。
- 合理的 Visibility Timeout。
- 最大重试次数。
- Dead Letter Queue。
- 2B 后台可见的失败任务和人工重放入口。

如果未来出现严格的单订单顺序要求，再按订单 ID 引入 SQS FIFO；不需要第一天把所有队列都设计成 FIFO。

## 7. 网络与安全取舍

- ALB 位于公有子网。
- ECS 与 Aurora 默认位于私有子网。
- 接受 NAT Gateway 的合理固定成本，换取常规、安全、易维护的出网方式。
- 优先配置 S3 Gateway Endpoint；其他 VPC Endpoint 根据流量和费用评估后增加。
- ECS Security Group 只接受来自 ALB 或必要内部服务的流量。
- Aurora 只接受来自 API 和 Worker Security Group 的连接。
- 2B 使用 Cognito 登录，实际业务权限继续由后端 RBAC 强制执行。
- Stripe 和供应商密钥不得出现在前端或代码仓库中。

## 8. 环境策略

| 环境 | 目标 | 建议 |
|------|------|------|
| Local | 快速开发 | Docker Compose 运行 PostgreSQL，AWS 服务使用测试账户或受控替代 |
| Dev | 联调 | 小规格 Fargate 和数据库，允许非高可用配置 |
| Staging | 上线验证 | 与生产保持相同拓扑，但使用较小容量和 Stripe 测试模式 |
| Production | 真实交易 | 稳定实例、备份、告警、受控变更和恢复演练 |

不同环境应使用同一套 CDK 构造，通过参数调整容量，避免开发环境和生产环境形成两套完全不同的架构。

## 9. 成本原则

值得较早支付的成本：

- 稳定运行的 API。
- Aurora、备份和恢复能力。
- SQS 可靠任务链路。
- 日志、告警和错误追踪。
- 安全的网络与密钥管理。
- 基础设施即代码。

暂缓引入：

- EKS。
- Kafka/MSK。
- OpenSearch。
- 大规模微服务拆分。
- 为每个订单步骤建立 Step Functions。
- 没有指标依据的 Redis/ElastiCache。

这些能力后置不是单纯为了省钱，而是因为当前业务复杂度还不足以抵消它们带来的开发和运维成本。

## 10. 演进路径

1. 第一阶段保持一个 API Service 和一个 Worker Service。
2. 订单增长后分别扩容 API 与 Worker，不改变领域模型。
3. 某类任务出现独立容量或故障隔离需求时，从 Worker 中拆出独立 ECS Service。
4. 复杂履约流程需要可视化编排和补偿时，再评估 Step Functions。
5. 商品搜索和分析需求超过 PostgreSQL 能力后，再评估专用搜索或分析服务。
6. 只有出现明确的团队边界和独立发布需求时，才拆分微服务。

## 11. 当前不变的技术决策

- 前后端继续使用 TypeScript。
- 2C、2B 保持 Next.js。
- 后端保持 NestJS + Fastify。
- 数据访问保持 Prisma。
- API 保持 REST + OpenAPI。
- 支付继续使用 Stripe Checkout + Webhook。
- 场景、商品、订单、供应商和履约仍由统一后端建模。

## 12. 相关文档

- [系统项目结构说明](系统项目结构说明.md)
- [2C 前端技术选型](../../apps/2c-frontend/docs/技术选型.md)
- [2B 前端技术选型](../../apps/2b-frontend/docs/技术选型.md)
- [后端技术选型](../../services/backend-service/docs/技术选型.md)
- [Codex Skills 与插件使用方案](../tooling/Codex_Skills与插件使用方案.md)
