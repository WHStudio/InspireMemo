package notes

import (
	"backend/internal/dao"
	"backend/internal/model/do"
	"backend/internal/model/entity"
	"context"
	"errors"

	"github.com/gogf/gf/v2/frame/g"
)

func (n *Notes) Updatenote(ctx context.Context, noteuuid, title, content, notebookUuid string) (note *entity.Notes, err error) {
	userUUID := g.RequestFromCtx(ctx).GetCtxVar("user_uuid")
	if userUUID == nil {
		return nil, errors.New("登录失效，请重新登录")
	}

	userID, err := g.Model("users").Fields("id").Where("uuid", userUUID).Value()
	if err != nil {
		return nil, errors.New("登录失效，请重新登录")
	}

	// 先检查笔记是否存在且用户有权访问
	err = dao.Notes.Ctx(ctx).Where("user_id", userID).Where("uuid", noteuuid).Scan(&note)
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}
	if note == nil {
		return nil, errors.New("笔记不存在或无权访问")
	}

	// 处理笔记本UUID
	var notebookID uint
	if notebookUuid != "" {
		// 如果指定了笔记本UUID，需要验证笔记本是否存在且属于当前用户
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

	// 执行更新操作
	result, err := dao.Notes.Ctx(ctx).Data(do.Notes{
		Title:      title,
		Content:    content,
		NotebookId: notebookID,
	}).Where(do.Notes{
		UserId: userID,
		Uuid:   noteuuid,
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
	err = dao.Notes.Ctx(ctx).Where("user_id", userID).Where("uuid", noteuuid).Scan(&note)
	if err != nil {
		return nil, errors.New("系统错误，请重试")
	}

	return note, nil
}
