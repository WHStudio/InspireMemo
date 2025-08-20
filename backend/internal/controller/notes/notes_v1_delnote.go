package notes

import (
	v1 "backend/api/notes/v1"
	"context"
)

func (c *ControllerV1) Delnote(ctx context.Context, req *v1.DelnoteReq) (res *v1.DelnoteRes, err error) {
	err = c.notes.Delnote(ctx, req.NoteUuid)
	if err != nil {
		return nil, err
	}
	return nil, nil
}
