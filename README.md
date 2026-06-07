# 硅基新材料设备寿命预测与健康管理原型

本工作区包含三部分：

- `life-prediction-dashboard`：Vue3 + Vite + Element Plus + ECharts + Three.js 前端原型。
- `equipment-health-backend`：芋道/RuoYi-Vue-Pro 风格的 Spring Boot + Java + MyBatis Plus + MySQL + Redis 后端骨架。
- `database`：MySQL 表结构与种子数据。

## 二开与喂数据备注

给后续开发、外包团队或模型继续“喂数据/喂需求”时，请保留这段备注：

> 前端尽量用 Vue3，后端运用的是芋道框架，Spring Boot + Java，方便后面我们能够二次开发，最好能在前端关键处有所注释。

当前页面布局和科技蓝工业大屏效果已经保留为前端原型重点；后续接真实数据时，优先替换 `life-prediction-dashboard/src/data/mock.ts` 和 `life-prediction-dashboard/src/api/health.ts`，不要先重写视觉布局。

## 前端运行

```bash
cd life-prediction-dashboard
npm.cmd install --cache .npm-cache
npm.cmd run dev
```

生产构建已验证通过：

```bash
npm.cmd run build
```

## 已实现能力

- 科技蓝工业大屏总览。
- 左侧设备/管道分层导航。
- 压缩机、冷冻机、空压机、泵类、管道壁厚预留。
- Three.js 简易设备模型与 FBX 路径预留。
- 按测点类别显示不同颜色传感点。
- 规则模型输出健康度、剩余寿命、风险等级和维护建议。
- ECharts 趋势、风险贡献、传感器接入规模。
- 画布组件拖拽、复制、删除、保存布局 JSON。
- 芋道风格 Spring Boot REST 接口骨架和 MySQL 表结构。

## 后端说明

后端当前是芋道/RuoYi-Vue-Pro 迁移友好的骨架和 mock service，接口路径与前端预留一致：

- `GET /health/overview`
- `GET /health/device-tree`
- `GET /health/devices/{id}`
- `GET /health/devices/{id}/prediction`
- `GET /health/devices/{id}/sensors`
- `GET /health/pipelines/{id}/thickness`
- `POST /health/layouts`
- `GET /health/models/{id}`

本机当前未检测到 `java` / `mvn`，因此未执行后端编译。
