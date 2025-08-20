package cmd

import (
	"backend/internal/controller/accounts"
	"backend/internal/controller/ai"
	"backend/internal/controller/notebooks"
	"backend/internal/controller/notes"
	"backend/internal/controller/users"
	"backend/internal/logic/middleware"
	"context"

	"github.com/gogf/gf/v2/frame/g"
	"github.com/gogf/gf/v2/net/ghttp"
	"github.com/gogf/gf/v2/os/gcmd"
)

var (
	Main = gcmd.Command{
		Name:  "main",
		Usage: "main",
		Brief: "start http server",
		Func: func(ctx context.Context, parser *gcmd.Parser) (err error) {
			s := g.Server()
			s.BindHandler("/api/v1/health", func(req *ghttp.Request) {
				req.Response.WriteJson(g.Map{"status": "ok"})
			})
			s.Group("/api/v1", func(group *ghttp.RouterGroup) {
				group.Middleware(ghttp.MiddlewareHandlerResponse)
				group.Group("/user", func(group2 *ghttp.RouterGroup) {
					group2.Middleware(ghttp.MiddlewareHandlerResponse)
					group2.Bind(
						users.NewV1(),
					)
				})
				group.Group("/account", func(group3 *ghttp.RouterGroup) {
					group3.Middleware(middleware.Auth)
					group3.Middleware(ghttp.MiddlewareHandlerResponse)
					group3.Bind(
						accounts.NewV1(),
					)
				})
				group.Group("/notebook", func(group4 *ghttp.RouterGroup) {
					group4.Middleware(middleware.Auth)
					group4.Middleware(ghttp.MiddlewareHandlerResponse)
					group4.Bind(
						notebooks.NewV1(),
					)
				})
				group.Group("/note", func(group5 *ghttp.RouterGroup) {
					group5.Middleware(middleware.Auth)
					group5.Middleware(ghttp.MiddlewareHandlerResponse)
					group5.Bind(
						notes.NewV1(),
					)
				})
				group.Group("/ai", func(group6 *ghttp.RouterGroup) {
					group6.Middleware(middleware.Auth)
					group6.Middleware(ghttp.MiddlewareHandlerResponse)
					group6.Bind(
						ai.NewV1(),
					)
				})
			})
			s.Run()
			return nil
		},
	}
)
