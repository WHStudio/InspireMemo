// =================================================================================
// Code generated and maintained by GoFrame CLI tool. DO NOT EDIT.
// =================================================================================

package ai

import (
	"context"

	"backend/api/ai/v1"
)

type IAiV1 interface {
	AIChat(ctx context.Context, req *v1.AIChatReq) (res *v1.AIChatRes, err error)
}
