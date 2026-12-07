# 更新日志 (Changelog)

[English](CHANGELOG.md) | 简体中文

---

## 0.8.22 — 2026-12-07

- **修复空 WAL 文件导致的回溯同步误判**：在 `discoverLocalConversations` 中将 SQLite WAL 模式只读打开产生的 0 字节 `.db-wal` 文件归一化为无 WAL（`null`），消除历史对话回溯时的并发修改误报，同时保留对非空 WAL 写入帧的严格拦截。
- **精确归一化 Protobuf 3 零输出省略**：在 `usageRecords()` 中，仅当 `outputTokens`、`responseOutputTokens`、`thinkingOutputTokens` 均未返回且关联 `PLANNER_RESPONSE` 步骤确认无正文响应与工具调用时，将 `output` 归一化为 `0`（不计为不完整）；真实缺失或非法字段仍严格保留告警。
- **有界定向自动退避重试**：在 `DesktopUsage` 中新增独立的 `retryTimer` / `retryQueue`（默认最多自动重试 4 次），对瞬时失败的对话按退避时间定向重试，不再全库重扫或长期停留在重试状态。

## 0.8.21 — 2026-11-27

- **无侵入共享 CDP 引导**：新增跨插件共享引导模块（`compat/cdp_bootstrap.py`），在不修改 `Antigravity.app` 与 `resources/app.asar` 签名的前提下，适配新版 Antigravity 默认关闭 CDP 的机制。
- **三端自动启动配置**：macOS 自动安装登录自启项（`com.moumouye.antigravity-cdp`，含当前会话防误杀守卫）与 `/Applications/Antigravity Launcher.app`；Windows 自动为桌面/开始菜单/任务栏快捷方式注入回环调试参数并配置登录自检守护；Linux 自动更新用户桌面入口。
- **多插件共存与管理增强**：通过统一公共目录、`schemaVersion` 防降级与 `consumers.json` 引用计数确保多款 Antigravity 插件安全共存与无损卸载还原；新增 `manage.py setup-cdp` 修复命令及 `status` 状态输出，并兼容 Windows `cp1252` 非 UTF-8 控制台输出。

## 0.8.20 — 2026-11-21

- **TPS 速率口径修正**：修正会话速率计算方式，将正文与思考 Token 全量计入速率分子，对齐模型总流式耗时，精准反映模型生成吞吐。
- **文案消除除法歧义**：优化前端状态栏与面板说明文案，消除正文与思考输出展示中的斜杠除法歧义，清晰呈现各部分 Token 明细。
- **凭据机制适配**：适配 Antigravity v2.34.0+ 环境变量 CSRF 凭据传递机制，增强后台进程与指标探查的稳定性。
- **无障碍与焦点加固**：完善用量弹窗无障碍规范，补全 `aria-modal="true"` 并实现 Shadow DOM 内部首尾焦点元素循环闭环，防止无头自动化测试焦点逃逸。
- **跨平台 CI 验证保障**：加固 macOS、Linux 与 Windows 多平台无头浏览器启动检测与自动化门禁，对齐 Node.js 22 LTS 运行环境。

## 0.8.19 — 2026-11-06

- 引入轻量级零依赖独立安装脚本 `install.py` 与 `install.ps1`，全面支持跨平台管道执行安装（`curl -fsSL ... | python3` 与 `irm ... | iex`）及双源镜像回退下载。
- 在发布工具链与 CI 工作流中支持 `--text-only` 模式，解耦版本发布通知与必须绑定的二进制资产。
- 重构首页文档结构，将中文设立为主首页，一键安装命令置顶呈现。
- 在跨账号场景下维护统一的设备级 `usage-v1` 账本：归属权与时效性校验严格绑定认证身份，物理存储目录归一；首读时自动合并历史按账号分散的旧目录并归档于 `.merged-<uuid>/`。
- 对齐聚合统计粒度：内存 JSON 概览与磁盘端 SQLite 聚合输出完全一致的每小时明细桶（`days[].hours`）。
- 内置离线静态计价表，恢复各模型的计费与人民币估算功能。
- 规范化通用辅助函数中的 `-n` 模型名称后缀清洗规则。
- 磁盘回建索引发布空值时，用量窗口展示重构过渡状态，并标注窗口外日期而非误报零用量。

## 0.8.18 — 2026-11-01

- 在 App、IDE 与命令行中全面接入 Argon 周额度展示（基于上游 `gemini-argon-wtu-weekly` 桶），纯周额度组自动省略五小时窗口，耗尽状态准确指示。
- 命令行配额展示兼容全量配额家族，保留色阶区分、终端边界约束与缓存计算，支持 `--preview-argon` 预览。
- 规范解析平铺与嵌套配额字段，避免将缺失或 null 值视为零，仅在显式请求刷新时传递 `forceRefresh`。
- 采纳来自社区的 Windows 套接字探测增强，验证所有权和地址后确认环回端口 TCP 连通性。
- 统一 App、IDE 与侧边栏的配额展示规则，平滑支持模型切换与重命名。
- 在侧边面板标题处展示清单声明的插件版本号，窄屏自适应隐藏并保留悬浮提示。
