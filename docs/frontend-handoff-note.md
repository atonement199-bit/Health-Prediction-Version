# 前端效果代码交付备注

请保留现有科技蓝工业大屏布局，当前重点是前端效果代码，不要先改成普通后台列表页。

给后续开发或模型继续喂数据时，请附带这段备注：

> 前端尽量用 Vue3，后端运用的是芋道框架，Spring Boot + Java，方便后面我们能够二次开发，最好能在前端关键处有所注释。

## 接手优先级

- 前端主入口：`life-prediction-dashboard/src/App.vue`
- 设备与管道 mock 数据：`life-prediction-dashboard/src/data/mock.ts`
- 前端接口预留：`life-prediction-dashboard/src/api/health.ts`
- 健康度规则模型：`life-prediction-dashboard/src/services/healthModel.ts`
- 3D/FBX 模型预留：`life-prediction-dashboard/src/components/ThreeModelViewer.vue`
- 画布拖拽与复制保存：`life-prediction-dashboard/src/components/LayoutEditor.vue`

## 后续接芋道

- 前端页面可迁入芋道前端菜单体系，保留 Vue3 组件拆分方式。
- 后端接口按 `equipment-health-backend` 的 `/health/*` 路径接入，也可以迁移成芋道模块。
- 数据表在 `database/schema.sql`，后续按芋道代码生成器规范补 VO、DO、Mapper、Service、Controller。
