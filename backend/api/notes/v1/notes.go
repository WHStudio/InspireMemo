package v1

import (
	"github.com/gogf/gf/v2/frame/g"
	"github.com/gogf/gf/v2/os/gtime"
)

type CreatenoteReq struct {
	g.Meta       `path:"/" method:"post"`
	NoteTitle    string `json:"note_title" v:"required|length:1,50#笔记标题不能为空|笔记标题长度应为{min}到{max}位"`
	NoteContent  string `json:"note_content" v:"required#笔记内容不能为空"`
	NotebookUuid string `json:"notebook_uuid"`
}

type CreatenoteRes struct {
	Uuid      string      `json:"note_uuid"`
	Title     string      `json:"note_title"`
	CreatedAt *gtime.Time `json:"created_at"`
}

type NoteList struct {
	Uuid         string      `json:"note_uuid"`
	Title        string      `json:"note_title"`
	NotebookUuid string      `json:"notebook_uuid"`
	CreatedAt    *gtime.Time `json:"created_at"`
	UpdatedAt    *gtime.Time `json:"updated_at"`
}

type GetnoteListReq struct {
	g.Meta `path:"/" method:"get"`
}

type GetnoteListRes struct {
	NoteList []NoteList `json:"list"`
	Total    int        `json:"total"`
}

type GetnoteProfReq struct {
	g.Meta   `path:"/{note_uuid}" method:"get"`
	NoteUuid string `json:"note_uuid" v:"required"`
}

type GetnoteProfRes struct {
	Uuid         string      `json:"note_uuid"`
	Title        string      `json:"note_title"`
	Content      string      `json:"note_content"`
	NotebookUuid string      `json:"notebook_uuid"`
	CreatedAt    *gtime.Time `json:"created_at"`
	UpdatedAt    *gtime.Time `json:"updated_at"`
}

type UpdatenoteReq struct {
	g.Meta       `path:"/{note_uuid}" method:"post"`
	NoteUuid     string `json:"note_uuid" v:"required"`
	NoteTitle    string `json:"note_title" v:"required|length:1,50#笔记标题不能为空|笔记标题长度应为{min}到{max}位"`
	NoteContent  string `json:"note_content" v:"required#笔记内容不能为空"`
	NotebookUuid string `json:"notebook_uuid"`
}

type UpdatenoteRes struct {
	Uuid      string      `json:"note_uuid"`
	Title     string      `json:"note_title"`
	CreatedAt *gtime.Time `json:"created_at"`
	UpdatedAt *gtime.Time `json:"updated_at"`
}

type DelnoteReq struct {
	g.Meta   `path:"/{note_uuid}" method:"delete"`
	NoteUuid string `json:"note_uuid" v:"required"`
}

type DelnoteRes struct {
}
