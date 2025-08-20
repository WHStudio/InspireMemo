package v1

import (
	"github.com/gogf/gf/v2/frame/g"
	"github.com/gogf/gf/v2/os/gtime"
)

type CreatenbReq struct {
	g.Meta       `path:"/" method:"post"`
	NotebookName string `json:"notebook_name" v:"required|length:1,50#笔记本名称不能为空|笔记本名称长度应为{min}到{max}位"`
}

type CreatenbRes struct {
	Uuid      string      `json:"notebook_uuid"`
	Name      string      `json:"notebook_name"`
	CreatedAt *gtime.Time `json:"created_at"`
}

type NbList struct {
	Uuid      string      `json:"notebook_uuid"`
	Name      string      `json:"notebook_name"`
	CreatedAt *gtime.Time `json:"created_at"`
	UpdatedAt *gtime.Time `json:"updated_at"`
}

type GetnbListReq struct {
	g.Meta `path:"/" method:"get"`
}

type GetnbListRes struct {
	NbList []NbList `json:"list"`
	Total  int      `json:"total"`
}

type GetnbProfReq struct {
	g.Meta       `path:"/{notebook_uuid}" method:"get"`
	NotebookUuid string `json:"notebook_uuid" v:"required"`
}

type GetnbProfRes struct {
	Uuid      string      `json:"notebook_uuid"`
	Name      string      `json:"notebook_name"`
	CreatedAt *gtime.Time `json:"created_at"`
	UpdatedAt *gtime.Time `json:"updated_at"`
}

type UpdatenbReq struct {
	g.Meta       `path:"/{notebook_uuid}" method:"post"`
	NotebookUuid string `json:"notebook_uuid" v:"required"`
	NotebookName string `json:"notebook_name" v:"required"`
}

type UpdatenbRes struct {
	Uuid      string      `json:"notebook_uuid"`
	Name      string      `json:"notebook_name"`
	CreatedAt *gtime.Time `json:"created_at"`
	UpdatedAt *gtime.Time `json:"updated_at"`
}

type DelnbReq struct {
	g.Meta       `path:"/{notebook_uuid}" method:"delete"`
	NotebookUuid string `json:"notebook_uuid" v:"required"`
}

type DelnbRes struct {
}
