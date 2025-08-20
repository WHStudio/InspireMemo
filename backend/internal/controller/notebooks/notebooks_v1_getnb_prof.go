package notebooks

import (
	"context"

	v1 "backend/api/notebooks/v1"
)

func (c *ControllerV1) GetnbProf(ctx context.Context, req *v1.GetnbProfReq) (res *v1.GetnbProfRes, err error) {
	prof, err := c.notebooks.GetnbProf(ctx, req.NotebookUuid)
	if err != nil {
		return nil, err
	}
	return &v1.GetnbProfRes{
		Uuid:      prof.Uuid,
		Name:      prof.Name,
		CreatedAt: prof.CreatedAt,
		UpdatedAt: prof.UpdatedAt,
	}, nil
}
