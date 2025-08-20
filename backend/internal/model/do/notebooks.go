// =================================================================================
// Code generated and maintained by GoFrame CLI tool. DO NOT EDIT.
// =================================================================================

package do

import (
	"github.com/gogf/gf/v2/frame/g"
	"github.com/gogf/gf/v2/os/gtime"
)

// Notebooks is the golang structure of table notebooks for DAO operations like Where/Data.
type Notebooks struct {
	g.Meta    `orm:"table:notebooks, do:true"`
	Id        interface{} // 内部笔记本ID
	Uuid      interface{} // 对外笔记本UUID
	UserId    interface{} // 内部用户ID
	Name      interface{} // 笔记本名称
	CreatedAt *gtime.Time // 创建时间
	UpdatedAt *gtime.Time // 更新时间
	DeletedAt *gtime.Time // 删除时间
}
