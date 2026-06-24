# Infrastructure

这里用于维护 AWS CDK、环境参数和部署相关脚本。

建议正式初始化后按以下边界组织：

```text
infrastructure/
├── bin/          # CDK 应用入口
├── lib/          # 网络、数据、计算、队列等 Stack / Construct
├── config/       # Dev、Staging、Production 的非敏感配置
└── test/         # 基础设施测试
```

不得提交 AWS 凭证、Stripe 密钥、数据库密码或其他敏感配置。
