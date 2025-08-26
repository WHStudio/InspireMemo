package notebooks

import (
	"backend/internal/dao"
	"backend/internal/model/do"
	"backend/internal/model/entity"
	"context"
	"errors"

	"github.com/gogf/gf/v2/frame/g"
)

func (nb *Notebooks) Updatenb(ctx context.Context, notebookuuid string, nbname string) (notebook *entity.Notebooks, err error) {
	userUUID := g.RequestFromCtx(ctx).GetCtxVar("user_uuid")
	if userUUID == nil {
		return nil, errors.New("登录失效，请重新登录")
	}

	userID, err := g.Model("users").Fields("id").Where("uuid", userUUID).Value()
	if err != nil {
		return nil, errors.New("登录失效，请重新登录")
	}

	// 先检查笔记本是否存在且用户有权访问
	err = dao.Notebooks.Ctx(ctx).Where("user_id", userID).Where("uuid", notebookuuid).Scan(&notebook)
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}
	if notebook == nil {
		return nil, errors.New("笔记本不存在或无权访问")
	}

	// 执行更新操作
	result, err := dao.Notebooks.Ctx(ctx).Data(do.Notebooks{
		Name: nbname,
	}).Where(do.Notebooks{
		UserId: userID,
		Uuid:   notebookuuid,
	}).Update()
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}

	// 检查是否有记录被更新
	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}
	if rowsAffected == 0 {
		return nil, errors.New("系统错误，请重试")
	}

	// 重新查询数据库获取更新后的完整数据
	err = dao.Notebooks.Ctx(ctx).Where("user_id", userID).Where("uuid", notebookuuid).Scan(&notebook)
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}

	return notebook, nil
}
