package notes

import (
	"backend/internal/dao"
	"backend/internal/model/do"
	"backend/internal/model/entity"
	"context"
	"errors"

	"github.com/gogf/gf/v2/frame/g"
	"github.com/google/uuid"
)

func (n *Notes) Createnote(ctx context.Context, title, content, notebookUuid string) (note *entity.Notes, err error) {
	newuuid := uuid.New().String()
	userUUID := g.RequestFromCtx(ctx).GetCtxVar("user_uuid")
	if userUUID == nil {
		return nil, errors.New("登录失效，请重新登录")
	}

	userID, err := g.Model("users").Fields("id").Where("uuid", userUUID).Value()
	if err != nil {
		return nil, errors.New("登录失效，请重新登录")
	}

	// 如果指定了笔记本UUID，需要验证笔记本是否存在且属于当前用户
	var notebookID uint
	if notebookUuid != "" {
		var notebook entity.Notebooks
		err = dao.Notebooks.Ctx(ctx).Where("uuid", notebookUuid).Where("user_id", userID).Scan(&notebook)
		if err != nil {
			return nil, errors.New("笔记本不存在或无权访问")
		}
		if notebook.Id == 0 {
			return nil, errors.New("系统错误，请重试")
		}
		notebookID = notebook.Id
	}

	_, err = dao.Notes.Ctx(ctx).Data(do.Notes{
		Uuid:       newuuid,
		Title:      title,
		Content:    content,
		UserId:     userID,
		NotebookId: notebookID,
	}).Insert()
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}

	// 使用UUID查询更准确，同时验证用户权限
	err = dao.Notes.Ctx(ctx).Where("uuid", newuuid).Where("user_id", userID).Scan(&note)
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}
	if note == nil {
		return nil, errors.New("系统错误，请重试")
	}

	return note, nil
}
