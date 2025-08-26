package users

import (
	"backend/internal/consts"
	"backend/internal/dao"
	"backend/internal/model/entity"
	"context"
	"errors"
	"time"

	"github.com/gogf/gf/v2/frame/g"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

func (u *Users) Login(ctx context.Context, username, password string) (token string, err error) {
	var user *entity.Users

	// 查询用户
	err = dao.Users.Ctx(ctx).Where("username", username).Scan(&user)
	if err != nil {
		return "", errors.New("系统错误，请重试")
	}
	if user == nil {
		return "", errors.New("用户不存在或密码错误")
	}

	// 验证密码
	err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password))
	if err != nil {
		return "", errors.New("用户不存在或密码错误")
	}

	// 生成JWT token
	token, err = u.generateJWTToken(ctx, user)
	if err != nil {
		return "", errors.New("系统错误，请重试")
	}

	return token, nil
}

// generateJWTToken 生成JWT token
func (u *Users) generateJWTToken(ctx context.Context, user *entity.Users) (string, error) {
	// 获取JWT配置
	jwtSecret := g.Cfg().MustGet(ctx, "jwt.secret").String()
	if jwtSecret == "" {
		return "", errors.New("未配置JWT密钥，请联系管理员")
	}

	jwtExpire := g.Cfg().MustGet(ctx, "jwt.expire", 86400).Int64()

	// 创建token的claims
	claims := jwt.MapClaims{
		"user_uuid": user.Uuid,
		"user_name": user.Username,
		"iss":       consts.JwtIssuer,
		"aud":       consts.JwtAudience,
		"exp":       time.Now().Add(time.Duration(jwtExpire) * time.Second).Unix(),
		"iat":       time.Now().Unix(),
	}

	// 创建token
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)

	// 签名token
	tokenString, err := token.SignedString([]byte(jwtSecret))
	if err != nil {
		return "", errors.New("系统错误，请重试")
	}

	return tokenString, nil
}
