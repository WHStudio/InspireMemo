package accounts

import (
	"context"

	v1 "backend/api/accounts/v1"
)

func (c *ControllerV1) Profile(ctx context.Context, req *v1.ProfileReq) (res *v1.ProfileRes, err error) {
	user, err := c.users.Profile(ctx)
	if err != nil {
		return nil, err
	}

	return &v1.ProfileRes{
		Uuid:      user.Uuid,
		Username:  user.Username,
		CreatedAt: user.CreatedAt,
	}, nil
}
