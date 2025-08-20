package v1

import "github.com/gogf/gf/v2/frame/g"

type AIChatReq struct {
	g.Meta      `path:"/chat" method:"post"`
	UserMessage string `json:"user_message" v:"required#用户消息不能为空"`
}

type AIChatRes struct {
	AIMessage string `json:"ai_message"`
}
