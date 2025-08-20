package ai

import (
	"context"

	v1 "backend/api/ai/v1"
)

func (c *ControllerV1) AIChat(ctx context.Context, req *v1.AIChatReq) (res *v1.AIChatRes, err error) {
	aimessage, err := c.ai.AIChat(ctx, req.UserMessage)
	if err != nil {
		return nil, err
	}
	return &v1.AIChatRes{
		AIMessage: aimessage,
	}, nil
}
