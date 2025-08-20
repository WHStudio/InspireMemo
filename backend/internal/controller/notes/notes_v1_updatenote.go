package notes

import (
	v1 "backend/api/notes/v1"
	"context"
)

func (c *ControllerV1) Updatenote(ctx context.Context, req *v1.UpdatenoteReq) (res *v1.UpdatenoteRes, err error) {
	note, err := c.notes.Updatenote(ctx, req.NoteUuid, req.NoteTitle, req.NoteContent, req.NotebookUuid)
	if err != nil {
		return nil, err
	}
	return &v1.UpdatenoteRes{
		Uuid:      note.Uuid,
		Title:     note.Title,
		CreatedAt: note.CreatedAt,
		UpdatedAt: note.UpdatedAt,
	}, nil
}
