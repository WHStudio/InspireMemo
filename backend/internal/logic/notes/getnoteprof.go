package notes

import (
	"backend/internal/dao"
	"backend/internal/model/entity"
	"context"
	"errors"

	"github.com/gogf/gf/v2/frame/g"
)

func (n *Notes) GetnoteProf(ctx context.Context, noteuuid string) (note *entity.Notes, err error) {
	userID := g.RequestFromCtx(ctx).GetCtxVar("user_id")
	if userID == nil {
		return nil, errors.New("登录失效，请重新登录")
	}
	err = dao.Notes.Ctx(ctx).Where("user_id", userID).Where("uuid", noteuuid).Scan(&note)
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}
	if note == nil {
		return nil, errors.New("笔记不存在或无权访问")
	}
	return note, nil
}
