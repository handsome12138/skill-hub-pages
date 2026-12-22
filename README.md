# Skill Hub Pages

[打开 Skill Hub](https://handsome12138.github.io/skill-hub-pages/)

这个仓库维护公开 Skill 目录。页面支持按来源、方向、分类和关键词查找。自有 Skill 的说明和 ZIP 链接到 [私有技能仓库](https://github.com/handsome12138/skill-hub)，访问需要仓库权限。外源收藏链接到原作者的页面。

## 添加目录条目

编辑 [catalog.json](catalog.json)，在数组中新增一条记录。

| 字段 | 填写内容 |
| --- | --- |
| `name`、`description` | 展示名称和简短说明 |
| `source` | 自有技能填 `owned`，外源收藏填 `external` |
| `category` | 如「工作用」「生活用」，新分类会自动出现在筛选项里 |
| `direction` | 可选方向，如「前端」。填写后会显示方向标签并加入筛选项 |
| `tags` | 可选标签列表 |
| `url` | 自有技能填私有仓库文件地址，外源收藏填原作者的项目或说明页 |
| `downloadUrl` | 可选下载地址，可指向 GitHub ZIP、Release 或原作者的下载页 |

GitHub Pages 会公开 `catalog.json` 的内容。只在目录里记录可以公开的名称、说明、标签和链接。自有 Skill 更新时，先按私有仓库的维护说明生成下载包，再添加需要公开展示的条目。

GitHub Pages 从 `main` 分支的根目录发布。提交目录改动后，页面会加载新条目。
