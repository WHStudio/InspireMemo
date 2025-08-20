// =================================================================================
// Code generated and maintained by GoFrame CLI tool. DO NOT EDIT.
// =================================================================================

package entity

import (
	"github.com/gogf/gf/v2/os/gtime"
)

// Notebooks is the golang structure for table notebooks.
type Notebooks struct {
	Id        uint        `json:"id"         orm:"id"         description:"内部笔记本ID"`   // 内部笔记本ID
	Uuid      string      `json:"uuid"       orm:"uuid"       description:"对外笔记本UUID"` // 对外笔记本UUID
	UserId    uint        `json:"user_id"    orm:"user_id"    description:"内部用户ID"`    // 内部用户ID
	Name      string      `json:"name"       orm:"name"       description:"笔记本名称"`     // 笔记本名称
	CreatedAt *gtime.Time `json:"created_at" orm:"created_at" description:"创建时间"`      // 创建时间
	UpdatedAt *gtime.Time `json:"updated_at" orm:"updated_at" description:"更新时间"`      // 更新时间
	DeletedAt *gtime.Time `json:"deleted_at" orm:"deleted_at" description:"删除时间"`      // 删除时间
}
