package users

import (
	"backend/internal/dao"
	"backend/internal/model/do"
	"backend/internal/model/entity"
	"context"
	"errors"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
)

func (u *Users) Register(ctx context.Context, username, password string) (user *entity.Users, err error) {
	// 检查用户名是否已存在
	count, err := dao.Users.Ctx(ctx).Where("username", username).Count()
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}
	if count > 0 {
		return nil, errors.New("用户已存在")
	}

	newuuid := uuid.New().String()

	// 加密密码
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}

	// 插入新用户
	_, err = dao.Users.Ctx(ctx).Data(do.Users{
		Uuid:     newuuid,
		Username: username,
		Password: string(hashedPassword),
	}).Insert()
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}

	// 查询刚创建的用户
	err = dao.Users.Ctx(ctx).Where("uuid", newuuid).Scan(&user)
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}
	if user == nil {
		return nil, errors.New("系统错误，请重试")
	}

	return user, nil
}
