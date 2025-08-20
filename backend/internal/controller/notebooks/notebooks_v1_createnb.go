package notebooks

import (
	v1 "backend/api/notebooks/v1"
	"context"
)

func (c *ControllerV1) Createnb(ctx context.Context, req *v1.CreatenbReq) (res *v1.CreatenbRes, err error) {
	nb, err := c.notebooks.Createnb(ctx, req.NotebookName)
	if err != nil {
		return nil, err
	}
	return &v1.CreatenbRes{
		Uuid:      nb.Uuid,
		Name:      nb.Name,
		CreatedAt: nb.CreatedAt,
	}, err
}
