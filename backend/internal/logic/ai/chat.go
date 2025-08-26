package ai

import (
	"context"
	"errors"

	"github.com/gogf/gf/v2/frame/g"
	"github.com/openai/openai-go"
	"github.com/openai/openai-go/option"
)

func (ai *Ai) AIChat(ctx context.Context, usermessage string) (aimessage string, err error) {
	userUUID := g.RequestFromCtx(ctx).GetCtxVar("user_uuid")
	if userUUID == nil {
		return "", errors.New("登录失效，请重新登录")
	}

	_, err = g.Model("users").Fields("id").Where("uuid", userUUID).Value()
	if err != nil {
		return "", errors.New("登录失效，请重新登录")
	}

	// 获取AI配置
	baseURL := g.Cfg().MustGet(ctx, "ai.baseurl").String()
	apiKey := g.Cfg().MustGet(ctx, "ai.apikey").String()
	modelName := g.Cfg().MustGet(ctx, "ai.modelname").String()

	if baseURL == "" || apiKey == "" || modelName == "" {
		return "", errors.New("AI配置异常，请联系管理员")
	}

	// 创建OpenAI客户端
	client := openai.NewClient(
		option.WithBaseURL(baseURL),
		option.WithAPIKey(apiKey),
	)

	// 调用OpenAI API
	chatCompletion, err := client.Chat.Completions.New(ctx, openai.ChatCompletionNewParams{
		Messages: []openai.ChatCompletionMessageParamUnion{
			openai.UserMessage(usermessage),
		},
		Model: openai.ChatModel(modelName),
	})

	if err != nil {
		g.Log().Errorf(ctx, "AI服务调用失败: %v", err)
		return "", errors.New("系统错误，请重试")
	}

	// 检查响应是否有效
	if len(chatCompletion.Choices) == 0 {
		return "", errors.New("系统错误，请重试")
	}

	return chatCompletion.Choices[0].Message.Content, nil
}
