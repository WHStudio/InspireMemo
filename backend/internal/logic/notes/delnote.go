package notes

import (
	"backend/internal/dao"
	"backend/internal/model/do"
	"context"
	"errors"

	"github.com/gogf/gf/v2/frame/g"
)

func (n *Notes) Delnote(ctx context.Context, noteuuid string) error {
	userUUID := g.RequestFromCtx(ctx).GetCtxVar("user_uuid")
	if userUUID == nil {
		return errors.New("登录失效，请重新登录")
	}

	userID, err := g.Model("users").Fields("id").Where("uuid", userUUID).Value()
	if err != nil {
		return errors.New("登录失效，请重新登录")
	}

	// 先检查笔记是否存在且用户有权访问
	var count int
	count, err = dao.Notes.Ctx(ctx).Where(do.Notes{
		UserId: userID,
		Uuid:   noteuuid,
	}).Count()
	if err != nil {
		return errors.New("系统错误，请重试")
	}
	if count == 0 {
		return errors.New("笔记不存在或无权访问")
	}

	// 执行删除操作（软删除）
	result, err := dao.Notes.Ctx(ctx).Where(do.Notes{
		UserId: userID,
		Uuid:   noteuuid,
	}).Delete()
	if err != nil {
		return errors.New("系统错误，请重试")
	}

	// 检查是否有记录被删除
	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return errors.New("系统错误，请重试")
	}
	if rowsAffected == 0 {
		return errors.New("系统错误，请重试")
	}

	return nil
}
