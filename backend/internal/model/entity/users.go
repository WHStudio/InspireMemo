// =================================================================================
// Code generated and maintained by GoFrame CLI tool. DO NOT EDIT.
// =================================================================================

package entity

import (
	"github.com/gogf/gf/v2/os/gtime"
)

// Users is the golang structure for table users.
type Users struct {
	Id        uint        `json:"id"         orm:"id"         description:"内部用户ID"`   // 内部用户ID
	Uuid      string      `json:"uuid"       orm:"uuid"       description:"对外用户UUID"` // 对外用户UUID
	Username  string      `json:"username"   orm:"username"   description:"用户名"`      // 用户名
	Password  string      `json:"password"   orm:"password"   description:"加密存储密码"`   // 加密存储密码
	CreatedAt *gtime.Time `json:"created_at" orm:"created_at" description:"创建时间"`     // 创建时间
}
