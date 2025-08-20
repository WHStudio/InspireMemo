package v1

import (
	"github.com/gogf/gf/v2/frame/g"
	"github.com/gogf/gf/v2/os/gtime"
)

type ProfileReq struct {
	g.Meta `path:"/profile" method:"get"`
}

type ProfileRes struct {
	Uuid      string      `json:"user_uuid"`
	Username  string      `json:"user_name"`
	CreatedAt *gtime.Time `json:"created_at"`
}

type ChangepwdReq struct {
	g.Meta    `path:"/changepwd" method:"post"`
	Password1 string `json:"password1" v:"required|password3#密码不能为空|密码必须为6~18位且包含大小写字母、数字和特殊字符"`
	Password2 string `json:"password2" v:"required|same:password1#请确认密码|两次密码不一致"`
}

type ChangepwdRes struct {
}
