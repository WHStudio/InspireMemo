package users

import (
	v1 "backend/api/users/v1"
	"context"
)

func (c *ControllerV1) Register(ctx context.Context, req *v1.RegisterReq) (res *v1.RegisterRes, err error) {
	user, err := c.users.Register(ctx, req.Username, req.Password1)
	if err != nil {
		return nil, err
	}
	return &v1.RegisterRes{
		Uuid:      user.Uuid,
		Username:  user.Username,
		CreatedAt: user.CreatedAt,
	}, nil
}
