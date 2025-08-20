// =================================================================================
// Code generated and maintained by GoFrame CLI tool. DO NOT EDIT.
// =================================================================================

package entity

import (
	"github.com/gogf/gf/v2/os/gtime"
)

// Notes is the golang structure for table notes.
type Notes struct {
	Id         uint        `json:"id"          orm:"id"          description:"内部笔记ID"`           // 内部笔记ID
	Uuid       string      `json:"uuid"        orm:"uuid"        description:"对外笔记UUID"`         // 对外笔记UUID
	UserId     uint        `json:"user_id"     orm:"user_id"     description:"内部用户ID"`           // 内部用户ID
	NotebookId uint        `json:"notebook_id" orm:"notebook_id" description:"内部笔记本ID，为空表示未分类"`  // 内部笔记本ID，为空表示未分类
	Title      string      `json:"title"       orm:"title"       description:"笔记标题"`             // 笔记标题
	Content    string      `json:"content"     orm:"content"     description:"笔记内容（Markdown格式）"` // 笔记内容（Markdown格式）
	CreatedAt  *gtime.Time `json:"created_at"  orm:"created_at"  description:"创建时间"`             // 创建时间
	UpdatedAt  *gtime.Time `json:"updated_at"  orm:"updated_at"  description:"更新时间"`             // 更新时间
	DeletedAt  *gtime.Time `json:"deleted_at"  orm:"deleted_at"  description:"删除时间"`             // 删除时间
}
