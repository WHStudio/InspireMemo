package middleware

import (
	"backend/internal/consts"
	"net/http"
	"strings"

	"github.com/gogf/gf/v2/frame/g"
	"github.com/gogf/gf/v2/net/ghttp"
	"github.com/golang-jwt/jwt/v5"
)

func Auth(r *ghttp.Request) {
	// 获取Authorization header
	authHeader := r.Header.Get("Authorization")
	if authHeader == "" {
		r.Response.WriteStatus(http.StatusUnauthorized)
		r.Response.WriteJson(g.Map{"error": "请提供Authorization: Bearer {token}"})
		r.Exit()
		return
	}

	// 提取token (通常格式为 "Bearer <token>")
	var tokenString string
	if strings.HasPrefix(authHeader, "Bearer ") {
		tokenString = strings.TrimPrefix(authHeader, "Bearer ")
	} else {
		tokenString = authHeader
	}

	// 获取JWT配置
	jwtSecret := g.Cfg().MustGet(r.Context(), "jwt.secret").String()
	if jwtSecret == "" {
		r.Response.WriteStatus(http.StatusInternalServerError)
		r.Response.WriteJson(g.Map{"error": "未配置JWT密钥，请联系管理员"})
		r.Exit()
		return
	}

	// 解析并验证token
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		// 验证签名方法
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, jwt.ErrSignatureInvalid
		}
		return []byte(jwtSecret), nil
	})

	if err != nil || !token.Valid {
		r.Response.WriteStatus(http.StatusForbidden)
		r.Response.WriteJson(g.Map{"error": "Token无效或已过期，请重新登录"})
		r.Exit()
		return
	}

	// 验证claims
	if claims, ok := token.Claims.(jwt.MapClaims); ok {
		// 验证issuer和audience
		if iss, ok := claims["iss"].(string); !ok || iss != consts.JwtIssuer {
			r.Response.WriteStatus(http.StatusForbidden)
			r.Response.WriteJson(g.Map{"error": "Token无效或已过期，请重新登录"})
			r.Exit()
			return
		}
		if aud, ok := claims["aud"].(string); !ok || aud != consts.JwtAudience {
			r.Response.WriteStatus(http.StatusForbidden)
			r.Response.WriteJson(g.Map{"error": "Token无效或已过期，请重新登录"})
			r.Exit()
			return
		}

		// 将用户信息添加到请求上下文中
		r.SetCtxVar("user_id", claims["user_id"])
		r.SetCtxVar("username", claims["username"])
	} else {
		r.Response.WriteStatus(http.StatusForbidden)
		r.Response.WriteJson(g.Map{"error": "Token无效或已过期，请重新登录"})
		r.Exit()
		return
	}

	r.Middleware.Next()
}
