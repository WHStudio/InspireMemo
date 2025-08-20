package notes

import (
	v1 "backend/api/notes/v1"
	"context"
)

func (c *ControllerV1) Createnote(ctx context.Context, req *v1.CreatenoteReq) (res *v1.CreatenoteRes, err error) {
	note, err := c.notes.Createnote(ctx, req.NoteTitle, req.NoteContent, req.NotebookUuid)
	if err != nil {
		return nil, err
	}
	return &v1.CreatenoteRes{
		Uuid:      note.Uuid,
		Title:     note.Title,
		CreatedAt: note.CreatedAt,
	}, err
}
