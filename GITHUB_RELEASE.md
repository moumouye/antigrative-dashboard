# Antigravity 仪表盘 v0.8.22 发版说明

### 核心更新与说明

- **修复历史回溯空 WAL 文件误判**：在本地会话指纹采集（`discoverLocalConversations`）中将 SQLite WAL 模式只读打开产生的 0 字节 `.db-wal` 归一化为无 WAL，彻底解决历史对话回溯时误判「导入期间历史变更」并反复重试的问题，同时继续严格拦截非空 WAL 写入。
- **精确处理 Protobuf 3 零输出省略**：仅当模型响应元数据未返回输出计数且关联 `PLANNER_RESPONSE` 步骤确认无正文输出与工具调用（如报错中断轮次）时，将输出归零并自动愈合既有账本记录；真正缺失或损坏的计数仍严格标记为不完整并保留告警。
- **补齐有界定向退避重试**：为历史回溯瞬时失败增加独立的 `retryTimer` 与 `retryQueue`（默认最多自动重试 4 次），到期后仅对失败队列执行定向重试，不重扫全量历史库。

---

*详细更新历史请参阅 [CHANGELOG.zh-CN.md](CHANGELOG.zh-CN.md) 与 [CHANGELOG.md](CHANGELOG.md)。*
