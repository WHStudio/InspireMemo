// =================================================================================
// Code generated and maintained by GoFrame CLI tool. DO NOT EDIT.
// =================================================================================

package notebooks

import (
	"context"

	"backend/api/notebooks/v1"
)

type INotebooksV1 interface {
	Createnb(ctx context.Context, req *v1.CreatenbReq) (res *v1.CreatenbRes, err error)
	GetnbList(ctx context.Context, req *v1.GetnbListReq) (res *v1.GetnbListRes, err error)
	GetnbProf(ctx context.Context, req *v1.GetnbProfReq) (res *v1.GetnbProfRes, err error)
	Updatenb(ctx context.Context, req *v1.UpdatenbReq) (res *v1.UpdatenbRes, err error)
	Delnb(ctx context.Context, req *v1.DelnbReq) (res *v1.DelnbRes, err error)
}
