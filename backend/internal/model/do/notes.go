// =================================================================================
// Code generated and maintained by GoFrame CLI tool. DO NOT EDIT.
// =================================================================================

package do

import (
	"github.com/gogf/gf/v2/frame/g"
	"github.com/gogf/gf/v2/os/gtime"
)

// Notes is the golang structure of table notes for DAO operations like Where/Data.
type Notes struct {
	g.Meta     `orm:"table:notes, do:true"`
	Id         interface{} // 内部笔记ID
	Uuid       interface{} // 对外笔记UUID
	UserId     interface{} // 内部用户ID
	NotebookId interface{} // 内部笔记本ID，为空表示未分类
	Title      interface{} // 笔记标题
	Content    interface{} // 笔记内容（Markdown格式）
	CreatedAt  *gtime.Time // 创建时间
	UpdatedAt  *gtime.Time // 更新时间
	DeletedAt  *gtime.Time // 删除时间
}
