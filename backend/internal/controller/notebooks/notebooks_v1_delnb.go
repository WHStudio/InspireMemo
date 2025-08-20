package notebooks

import (
	"context"

	v1 "backend/api/notebooks/v1"
)

func (c *ControllerV1) Delnb(ctx context.Context, req *v1.DelnbReq) (res *v1.DelnbRes, err error) {
	err = c.notebooks.Delnb(ctx, req.NotebookUuid)
	if err != nil {
		return nil, err
	}
	return nil, nil
}
