package notebooks

import (
	"context"

	v1 "backend/api/notebooks/v1"
)

func (c *ControllerV1) Updatenb(ctx context.Context, req *v1.UpdatenbReq) (res *v1.UpdatenbRes, err error) {
	nb, err := c.notebooks.Updatenb(ctx, req.NotebookUuid, req.NotebookName)
	if err != nil {
		return nil, err
	}

	return &v1.UpdatenbRes{
		Uuid:      nb.Uuid,
		Name:      nb.Name,
		CreatedAt: nb.CreatedAt,
		UpdatedAt: nb.UpdatedAt,
	}, nil
}
