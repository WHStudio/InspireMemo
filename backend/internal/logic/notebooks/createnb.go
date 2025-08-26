package notebooks

import (
	"backend/internal/dao"
	"backend/internal/model/do"
	"backend/internal/model/entity"
	"context"
	"errors"

	"github.com/gogf/gf/v2/frame/g"
	"github.com/google/uuid"
)

func (nb *Notebooks) Createnb(ctx context.Context, nbname string) (notebook *entity.Notebooks, err error) {
	newuuid := uuid.New().String()
	userUUID := g.RequestFromCtx(ctx).GetCtxVar("user_uuid")
	if userUUID == nil {
		return nil, errors.New("登录失效，请重新登录")
	}

	userID, err := g.Model("users").Fields("id").Where("uuid", userUUID).Value()
	if err != nil {
		return nil, errors.New("登录失效，请重新登录")
	}

	_, err = dao.Notebooks.Ctx(ctx).Data(do.Notebooks{
		Uuid:   newuuid,
		Name:   nbname,
		UserId: userID,
	}).Insert()
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}

	// 使用UUID查询更准确，同时验证用户权限
	err = dao.Notebooks.Ctx(ctx).Where("uuid", newuuid).Where("user_id", userID).Scan(&notebook)
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}
	if notebook == nil {
		return nil, errors.New("系统错误，请重试")
	}

	return notebook, nil
}
