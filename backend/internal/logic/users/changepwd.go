package users

import (
	"backend/internal/dao"
	"backend/internal/model/do"
	"context"
	"errors"

	"github.com/gogf/gf/v2/frame/g"
	"golang.org/x/crypto/bcrypt"
)

func (u *Users) Changepwd(ctx context.Context, password string) error {
	userUUID := g.RequestFromCtx(ctx).GetCtxVar("user_uuid")
	if userUUID == nil {
		return errors.New("登录失效，请重新登录")
	}

	userID, err := g.Model("users").Fields("id").Where("uuid", userUUID).Value()
	if err != nil {
		return errors.New("登录失效，请重新登录")
	}

	// 加密密码
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return errors.New("系统错误，请重试")
	}

	result, err := dao.Users.Ctx(ctx).Data(do.Users{
		Password: string(hashedPassword),
	}).Where(do.Users{
		Id: userID,
	}).Update()
	if err != nil {
		return errors.New("系统错误，请重试")
	}

	// 检查是否有记录被更新
	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return errors.New("系统错误，请重试")
	}
	if rowsAffected == 0 {
		return errors.New("系统错误，请重试")
	}

	return nil
}
