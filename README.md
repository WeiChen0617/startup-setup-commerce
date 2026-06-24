# Startup Setup Commerce

面向英国远程办公人群和学生群体的场景化办公 / 学习解决方案电商项目。

当前仓库处于规划与工程准备阶段，并作为商业文档、产品设计、前后端代码和基础设施配置的统一项目根目录。

## 快速入口

- [项目文档索引](docs/README.md)
- [系统与代码结构](docs/architecture/系统项目结构说明.md)
- [AWS 技术架构](docs/architecture/AWS技术架构方案.md)
- [合伙人一页纸摘要](docs/business/partner/00_一页纸摘要.md)
- [行动路线图](docs/business/execution/行动路线图.md)

## 仓库结构

```text
startup-setup-commerce/
├── apps/
│   ├── 2c-frontend/          # 面向消费者的场景化购物前台
│   └── 2b-frontend/          # 面向内部团队的运营管理后台
├── services/
│   └── backend-service/      # 统一业务 API 与异步任务
├── packages/                 # 经过验证后再沉淀的共享代码
├── infrastructure/           # AWS CDK、环境与部署配置
└── docs/                     # 跨项目商业、调研、架构和工具文档
```

## 维护约定

1. 跨项目商业资料、调研和架构决策统一放在 `docs/`。
2. 只服务于单个应用的功能与技术说明放在对应项目的 `docs/` 中。
3. 前端代码分别维护在 `apps/2c-frontend/` 和 `apps/2b-frontend/`。
4. 后端 API、Worker、Prisma Schema 和供应商适配器统一维护在 `services/backend-service/`。
5. 只有被两个及以上工程实际复用的代码才进入 `packages/`，避免过早抽象。
6. AWS CDK 和部署脚本统一进入 `infrastructure/`，业务代码中不散落基础设施配置。
7. 密钥只保存在本地 `.env` 或密钥管理服务中；仓库仅提交脱敏的 `.env.example`。

## 当前工程边界

- 2C 前台：场景浏览、热点交互、组合清单、结账入口、订单与物流展示。
- 2B 后台：场景、商品、供应商、订单、履约、售后和合规资料管理。
- 统一后端：业务事实来源，负责支付、订单、拆单、履约、物流、权限和审计。
- 基础设施：当前推荐 AWS Amplify Hosting、ECS Fargate、Aurora PostgreSQL、SQS 与 CDK。

正式开始编码时，再在各工程目录中初始化具体框架和依赖；当前不提前生成无用脚手架。
