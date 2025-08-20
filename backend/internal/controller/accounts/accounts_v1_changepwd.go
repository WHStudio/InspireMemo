package accounts

import (
	"context"

	v1 "backend/api/accounts/v1"
)

func (c *ControllerV1) Changepwd(ctx context.Context, req *v1.ChangepwdReq) (res *v1.ChangepwdRes, err error) {
	err = c.users.Changepwd(ctx, req.Password1)
	if err != nil {
		return nil, err
	}

	return nil, nil
}
