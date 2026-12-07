# 本地服务与数据层开发规范与 AI 约束 (sidecars/panel/AGENTS.md)

本目录承载本地守护进程（Sidecar）、用量账本聚合服务、SQLite 异步持久化 Worker 与离线计费引擎。

---

## 1. 模块职责与边界 (Module Scope)

* **核心职责**：通过 Loopback IPC 桥接宿主请求、聚合会话级与设备级 Token 消耗、维护本地 `usage-v1` 账本（`.json` / `.sqlite`）并测算 API 成本；
* **所属范围**：`sidecars/panel/main.mjs`, `sidecars/panel/usage.mjs`, `sidecars/panel/local-conversations.mjs`, `sidecars/panel/pricing.mjs`, `sidecars/panel/context.mjs`, `sidecars/panel/usage-disk-worker.mjs`, `sidecars/panel/store.mjs`, `sidecars/panel/metrics.mjs`。

---

## 2. 模块不可逾越的物理红线 (Non-negotiable Invariants)

通用架构红线（Loopback 隔离、零隐私外发、计费策略）以 [`docs/boundaries.md`](../../docs/boundaries.md) 为唯一出处；本模块特有资源预算如下：
* **有界实时写队列与轨迹投影预算**：实时写队列上限 `4 MiB`（`liveMaxBytes`），单会话轨迹投影上限 `8 MiB`；超限长会话必须交由 `usage-disk-worker.mjs` 在后台异步写入 SQLite，严禁阻塞前台 UI 轮询。

---

## 3. 关联领域规范 (Domain Specification)

修改本目录任何代码时，必须强制同步核验并对齐以下核心领域规范：
* **Token 会计口径与子代理树状聚合** ➜ [`docs/USAGE.md`](../../docs/USAGE.md)
* **TPS 速率算法模型与 TTFT 剥离** ➜ [`docs/TPS.md`](../../docs/TPS.md)
* **模型上下文窗口与容量预警** ➜ [`docs/CONTEXT_LIMITS.md`](../../docs/CONTEXT_LIMITS.md)
* **超长会话异步流式分块协议** ➜ [`docs/LONG_CONVERSATIONS.md`](../../docs/LONG_CONVERSATIONS.md)
* **跨平台容灾与进程自愈状态机** ➜ [`docs/ROBUSTNESS.md`](../../docs/ROBUSTNESS.md)
* **应用更新与 NTFS 事务隔离** ➜ [`docs/UPDATES.md`](../../docs/UPDATES.md)

---

## 4. 局部唯一验证门禁 (Verification Gate)

```bash
node --test sidecars/panel/tests/*.test.mjs
```
断言账本聚合、子代理扣除、超长会话切片与价格测算全量通过。
