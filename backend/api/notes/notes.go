// =================================================================================
// Code generated and maintained by GoFrame CLI tool. DO NOT EDIT.
// =================================================================================

package notes

import (
	"context"

	"backend/api/notes/v1"
)

type INotesV1 interface {
	Createnote(ctx context.Context, req *v1.CreatenoteReq) (res *v1.CreatenoteRes, err error)
	GetnoteList(ctx context.Context, req *v1.GetnoteListReq) (res *v1.GetnoteListRes, err error)
	GetnoteProf(ctx context.Context, req *v1.GetnoteProfReq) (res *v1.GetnoteProfRes, err error)
	Updatenote(ctx context.Context, req *v1.UpdatenoteReq) (res *v1.UpdatenoteRes, err error)
	Delnote(ctx context.Context, req *v1.DelnoteReq) (res *v1.DelnoteRes, err error)
}
