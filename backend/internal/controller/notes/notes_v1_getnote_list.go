package notes

import (
	v1 "backend/api/notes/v1"
	"backend/internal/dao"
	"context"

	"github.com/gogf/gf/v2/frame/g"
)

func (c *ControllerV1) GetnoteList(ctx context.Context, req *v1.GetnoteListReq) (res *v1.GetnoteListRes, err error) {
	list, err := c.notes.GetnotsList(ctx)
	if err != nil {
		return nil, err
	}

	// 获取每个笔记对应的笔记本UUID
	noteList := make([]v1.NoteList, 0, len(list))
	for _, note := range list {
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

		noteList = append(noteList, v1.NoteList{
			Uuid:         note.Uuid,
			Title:        note.Title,
			NotebookUuid: notebookUuid,
			CreatedAt:    note.CreatedAt,
			UpdatedAt:    note.UpdatedAt,
		})
	}

	res = &v1.GetnoteListRes{
		NoteList: noteList,
		Total:    len(list),
	}

	return res, nil
}
