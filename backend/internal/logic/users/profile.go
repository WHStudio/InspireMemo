package users

import (
	"backend/internal/dao"
	"backend/internal/model/entity"
	"context"
	"errors"

	"github.com/gogf/gf/v2/frame/g"
)

func (u *Users) Profile(ctx context.Context) (user *entity.Users, err error) {
	// 从上下文中获取user_id
	userID := g.RequestFromCtx(ctx).GetCtxVar("user_id")
	if userID == nil {
		return nil, errors.New("登录失效，请重新登录")
	}

	err = dao.Users.Ctx(ctx).Where("id", userID).Scan(&user)
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}

	return user, nil
}
