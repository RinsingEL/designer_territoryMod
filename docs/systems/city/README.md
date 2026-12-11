# City 系统

City 承接 T4 `CitySeedRegistry` 和候选选址，在 D3-D7 生成可审查、可冻结、由 worldgen 落地的城市。当前唯一正式建筑路径是固定 NBT；configured structure、外部 Jigsaw、FunctionZone 先行和 late materialization 均不属于 active path。

## 下一轮设计讨论

[城市设计与完整落地](../../10_product/城市设计与完整落地/README.md)是 **设计中案总览**：按功能区选材、分项风格与换皮、主建筑台地及完整生成。正文按职责放置，入口见下方产品案索引；其中主建筑与分层台地已于 2026-10-09 获授权接入 Java，其余设计按各案状态推进。

## 当前主链

D4 设计循环与本次选材角色由[按功能区设计城市](10_product/案子/具体流程的案子/30_D4蓝图编译/按功能区设计城市/README.md)作为唯一实现当前案维护；[城市规模与空间组织](10_product/案子/具体流程的案子/00_跨阶段主线/城市规模与空间组织/README.md)是独立能力参考。景观规划由[景观独立空间与代价生长](10_product/案子/具体流程的案子/00_跨阶段主线/City景观独立空间与代价生长-v0.1/README.md)作为实现当前案维护，景观独立需求并按代价生长。

城区归纳与建设范围由[城区归纳与建设面](10_product/案子/具体流程的案子/60_LandUse与城市基面/City城区归纳与建设面-v0.1/README.md)接管实现；城墙由[城市边界与城墙](10_product/案子/具体流程的案子/40_D5至D7边界与激活/城市边界与城墙.md)接管重构。两案已接入代码并进行离线回归，尚未完成游戏内验收；正式 D4 与户外编译已取消建筑附属绿化生成。

道路沿线装饰由[道路沿线绿化与照明](10_product/案子/具体流程的案子/00_跨阶段主线/City道路沿线绿化与照明-v0.1/README.md)于 2026-09-18 接管实现：D6 在主体与道路、城墙预留之后安排可选树结构，按树冠尺寸计算间距与碰撞；树不执行建筑台面，也不作为城区建设面种子。当前新增树结构，路灯保留已有 SurfacePrint 能力，游戏内效果待验收。

下方说明主链入口；具体变更以对应当前案与数据契约为准，不能据此恢复已废弃的产品要求。提交恢复与基础域的独立能力参考见产品索引。

```text
T4 CitySeed
-> D3 局部地貌扫描与选址复核
-> D4 承接城市设计 / 全城设置 / 主次逐区选材与编译 / 局部和全城预览 / 定向修订 / 满意提交
-> D5 reservation 与 wall mask 预案
-> D6 当前世界 NBT identity / geometry lock，追加避让主体和城墙的可选道路树结构
-> D6 后按功能区核心高程（旧设计保留邻域取高）编译共享台地、道路两侧小间隙、设计公共绿化与 Landscape Parcel
-> execute_d5 激活结构与 LandUse
-> worldgen createStructures / FEATURES 分片落地
-> D7 ledger、现场观测与城墙衔接
```

正式 D4 冻结完整 CityBlueprint revision，输入允许完整设计或带 baseBlueprintHash 的局部替换补丁；宿主补齐省略的身份字段，并在显式相对权重模式下换算占比，再执行原有完整校验。同一 Context 的设计编译失败最多 5 次；提交校验拒绝、明确的程序搜索/安全上限及锚点终审故障不消耗设计预算。程序故障进入 blocked_by_program，保留方案，不要求 AI 重写。具体输入和恢复规则以 CityBlueprint 数据契约为准。

`groups[]`、`arrayCompositions[]` 与显式 `Landscape` 共同进入 D4：父阵列按完整 Group 范围编排子阵列；根组与根组合由设计者用 `anchorBlock` 给出世界坐标，嵌套成员由父布局组织。按 Patch 边界或 Patch 关系定位只为兼容未写坐标的旧蓝图保留，不再用于现行 D4 设计。景观以 owner 为种子按地形生长；数量或面积可被地形减少，零格写警告，不让整城失败。景观在 required owner 确立后、阵列 fill 前规划；后续建筑与道路可占用并裁去景观 spans，D6 后非零 Parcel 按冻结父子来源逐格生成。

D4 当前设计循环由 2026-10-07 用户授权的[按功能区设计城市](10_product/案子/具体流程的案子/30_D4蓝图编译/按功能区设计城市/README.md)接管。继承第二题，逐区明确核心、必需配套与可选填充，使用正式阵列编译和当前版本预览；已保存区可定向修订并冻结其他区。总览标记与受控扩张保留为可选能力；具体协议见 City 调试 MCP 接口。

2026-10-21 用户确认手册修订后的 D4 设计效果已恢复到以前的质量。当前状态仍为部分实现：手册版效果已获认可，城市地位与规模、种子措辞、总览增补子区和公共空间坐标四项程序整改已实现并通过自动验证，同 D3/素材快照实机复验待进行；具体要求与验收范围由上述 D4 当前案维护。

## 当前实现边界

- D4 采用“落地底线 / 布局质量”分层：最终同 Group 同 ref 指定内容、资源/边界/碰撞、功能区与必需关系必须通过；入口局部断路、阵列视觉缺口告警，允许继续 D5/D6。保留原阶段缺口与全部质量明细，不将可落地标成质量完善。详见 CityBlueprint 数据契约。
- D3 地貌事实由 `CityLandformReviewBuilder` 和 `LandUseTerrainFieldCompiler` 生成，不在 D4 重扫世界。
- D4 Context `v0.10`、Reference Catalog `v0.9`、snapshot `v0.10`、Blueprint `v0.12` 必须严格匹配。
- D2/D4 建筑读取 `city_template_catalog.v0.1` 和当前世界 NBT；D6 另读取内置道路树素材。普通建筑冻结为 `structure_start_beard_thin`，道路树为无地形适配的 `structure_start_decoration`。
- 托管规划配置中的版本化模板内容包在世界启动时自动安装到该世界 `generated`；manifest 必须完整覆盖当前 template catalog，D4 Context 前对全部模板执行当前世界 hash/尺寸预检。
- D6 后生成一个 Foundation owner：城区建设面按邻域主高程形成分级平台，台基只处理剩余局部高差；Landscape Parcel 保留自然地形。普通 GRID 在建筑落位时预留街巷净空，全部建筑落位后冻结服务真实入口的最小路网；功能景观含 `GROUND_PATH + CORRIDOR` 的农业/林场组改由大小不一的景观 Parcel 与一格间隔承担内部流线，不生成城市式 GRID 街网。COURTYARD/LINEAR/COMPACT 与可选 CENTER 轴街同样只冻结服务实际建筑入口的区内街巷。城市主路必须连接真实目的地且沿途具有实际交通用途；功能区关系、相向扩张和距离不得自动生成道路或桥梁。SurfacePrint 逐 block 执行 City 自有的分级材质道路、公共地表与绿化、住宅外溢边界。
- worldgen 只创建 City 自有单-piece template start；运行时 bbox 不回写规划几何。
- `key_then_array`、array loop、sequential session 和 cluster groups 只保留为实现层 legacy HTTP/测试代码，不再暴露为 Agent Loop MCP 工具，也不是正式 workflow 的失败保底。
- 城墙使用唯一的城区外轮廓、守卫塔与配套长墙段实现，旧并行算法已删除。门位来自穿越墙线的道路；无出城道路或无法承接的水体/高差会明确拒绝施工。大高差自动节点与绕河重规划尚未实现，游戏内素材衔接待验收；需求依据见《城市边界与城墙》。

## 产品入口

| 能力 | 当前文档 |
| --- | --- |
| City 产品案职责索引 | `10_product/案子/README.md` |
| 提交反馈与恢复能力参考 | `10_product/案子/具体流程的案子/30_D4蓝图编译/City提交纠错与失败恢复-v0.1/README.md` |

各独立能力的实现当前案、设计中案和能力参考在产品案职责索引维护，不在本页复制清单。已完成计划、失败原型、未实现方向和单次城市实例不保留在当前文档仓库，历史只从 Git 查询。

## 契约入口

- [AI 材质与方块检索](20_contracts/数据契约/CityAI材质与方块检索数据契约.md)

- `20_contracts/数据契约/CitySiteContext数据契约.md`
- `20_contracts/数据契约/CityLandformReviewPackage数据契约.md`
- `20_contracts/数据契约/CityBlueprint数据契约.md`
- `20_contracts/数据契约/City模板建筑主路径数据契约.md`
- `20_contracts/数据契约/City模板内容包配置数据契约.md`
- [城墙独立模块配置](20_contracts/数据契约/City城墙配置数据契约.md)
- [受控同国城际道路](20_contracts/数据契约/City城际道路数据契约.md)
- `20_contracts/数据契约/CityLandUseAreaPlan数据契约.md`
- `20_contracts/数据契约/CityWorldgenBlockObservation数据契约.md`
- `20_contracts/接口契约/City调试MCP接口.md`

## 实现与验收

- 代码导览：`30_code_guide/代码导览.md`
- 测试入口：`40_tests/测试入口.md`
- 影响面：`40_tests/影响面.md`
- 当前待复验故障：`40_tests/故障修复案/README.md`

用户最新确认与各职责链的实现当前案是需求依据；契约、代码和测试入口用于核对实现与验收，不得反向覆盖用户需求。


2026-09-18 增加模板景观 `CONTIGUOUS` 连片阵列：复用 template 自适应落地，按实际尺寸紧邻组织，不生成内部城市街网；天然景观保留。AI 可显式设计至 1024 个计划成员，实际保留数量与连通性以编译预览为准。契约见 CityBlueprint 数据契约，需求归阵列主从骨架与街带当前案。

2026-09-21 用户确认[聚落空间与地表升级](10_product/案子/具体流程的案子/00_跨阶段主线/聚落空间与地表升级/README.md)三案接管增量实现：结构角色选材与核心组合审查、聚落台地适用与贴地道路、城区公共地表与绿化。既有链路能力继续复用，冲突处以升级案最新确认为准。

2026-10-21 授权接管[乡野片区](10_product/案子/具体流程的案子/00_跨阶段主线/乡野片区/README.md)（乡野拼图与稀疏农舍组合，现已补齐大块田四项细化与树林梯度清理过渡方案，待实现与实机验收）与[地形线阵列](10_product/案子/具体流程的案子/30_D4蓝图编译/地形线阵列/README.md)（沿地形线排布与沿线设施，基础及岸线防落水已接入，待实机验收），现有景观与阵列能力保持。
