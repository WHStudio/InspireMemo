package notes

import (
	v1 "backend/api/notes/v1"
	"backend/internal/dao"
	"context"

	"github.com/gogf/gf/v2/frame/g"
)

func (c *ControllerV1) GetnoteProf(ctx context.Context, req *v1.GetnoteProfReq) (res *v1.GetnoteProfRes, err error) {
	note, err := c.notes.GetnoteProf(ctx, req.NoteUuid)
	if err != nil {
		return nil, err
	}

	var notebookUuid string
	if note.NotebookId != 0 {
		// 查询笔记本UUID
		var notebook struct {
			Uuid string `json:"uuid"`
		}
		err = dao.Notebooks.Ctx(ctx).Fields("uuid").Where("id", note.NotebookId).Scan(&notebook)
		if err != nil {
			g.Log().Warning(ctx, "Failed to get notebook uuid:", err)
		} else {
			notebookUuid = notebook.Uuid
		}
	}

	return &v1.GetnoteProfRes{
		Uuid:         note.Uuid,
		Title:        note.Title,
		Content:      note.Content,
		NotebookUuid: notebookUuid,
		CreatedAt:    note.CreatedAt,
		UpdatedAt:    note.UpdatedAt,
	}, nil
}
