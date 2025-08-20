package notebooks

import (
	"context"

	v1 "backend/api/notebooks/v1"
)

func (c *ControllerV1) GetnbList(ctx context.Context, req *v1.GetnbListReq) (res *v1.GetnbListRes, err error) {
	list, err := c.notebooks.GetnbList(ctx)
	if err != nil {
		return nil, err
	}

	nbl := make([]v1.NbList, 0, len(list))
	for _, notebook := range list {
		nbl = append(nbl, v1.NbList{
			Uuid:      notebook.Uuid,
			Name:      notebook.Name,
			CreatedAt: notebook.CreatedAt,
			UpdatedAt: notebook.UpdatedAt,
		})
	}

	res = &v1.GetnbListRes{
		NbList: nbl,
		Total:  len(list),
	}

	return res, nil
}
