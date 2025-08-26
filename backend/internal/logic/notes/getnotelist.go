package notes

import (
	"backend/internal/dao"
	"backend/internal/model/entity"
	"context"
	"errors"

	"github.com/gogf/gf/v2/frame/g"
)

func (n *Notes) GetnotsList(ctx context.Context) (list []entity.Notes, err error) {
	userUUID := g.RequestFromCtx(ctx).GetCtxVar("user_uuid")
	if userUUID == nil {
		return nil, errors.New("登录失效，请重新登录")
	}

	userID, err := g.Model("users").Fields("id").Where("uuid", userUUID).Value()
	if err != nil {
		return nil, errors.New("登录失效，请重新登录")
	}

	err = dao.Notes.Ctx(ctx).Where("user_id", userID).OrderDesc("updated_at").Scan(&list)
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}
	return list, nil
}
