package v1

import (
	"github.com/gogf/gf/v2/frame/g"
	"github.com/gogf/gf/v2/os/gtime"
)

type RegisterReq struct {
	g.Meta    `path:"/register" method:"post"`
	Username  string `json:"user_name" v:"required|length:4,20#用户名不能为空|账号长度应为{min}到{max}位"`
	Password1 string `json:"password1" v:"required|password3#密码不能为空|密码必须为6~18位且包含大小写字母、数字和特殊字符"`
	Password2 string `json:"password2" v:"required|same:password1#请确认密码|两次密码不一致"`
}

type RegisterRes struct {
	Uuid      string      `json:"user_uuid"`
	Username  string      `json:"user_name"`
	CreatedAt *gtime.Time `json:"created_at"`
}

type LoginReq struct {
	g.Meta   `path:"/login" method:"post"`
	Username string `json:"user_name" v:"required#用户名不能为空"`
	Password string `json:"password" v:"required#密码不能为空"`
}

type LoginRes struct {
	Token string `json:"token"`
}
