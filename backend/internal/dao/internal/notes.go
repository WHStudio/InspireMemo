// ==========================================================================
// Code generated and maintained by GoFrame CLI tool. DO NOT EDIT.
// ==========================================================================

package internal

import (
	"context"

	"github.com/gogf/gf/v2/database/gdb"
	"github.com/gogf/gf/v2/frame/g"
)

// NotesDao is the data access object for the table notes.
type NotesDao struct {
	table    string             // table is the underlying table name of the DAO.
	group    string             // group is the database configuration group name of the current DAO.
	columns  NotesColumns       // columns contains all the column names of Table for convenient usage.
	handlers []gdb.ModelHandler // handlers for customized model modification.
}

// NotesColumns defines and stores column names for the table notes.
type NotesColumns struct {
	Id         string // 内部笔记ID
	Uuid       string // 对外笔记UUID
	UserId     string // 内部用户ID
	NotebookId string // 内部笔记本ID，为空表示未分类
	Title      string // 笔记标题
	Content    string // 笔记内容（Markdown格式）
	CreatedAt  string // 创建时间
	UpdatedAt  string // 更新时间
	DeletedAt  string // 删除时间
}

// notesColumns holds the columns for the table notes.
var notesColumns = NotesColumns{
	Id:         "id",
	Uuid:       "uuid",
	UserId:     "user_id",
	NotebookId: "notebook_id",
	Title:      "title",
	Content:    "content",
	CreatedAt:  "created_at",
	UpdatedAt:  "updated_at",
	DeletedAt:  "deleted_at",
}

// NewNotesDao creates and returns a new DAO object for table data access.
func NewNotesDao(handlers ...gdb.ModelHandler) *NotesDao {
	return &NotesDao{
		group:    "default",
		table:    "notes",
		columns:  notesColumns,
		handlers: handlers,
	}
}

// DB retrieves and returns the underlying raw database management object of the current DAO.
func (dao *NotesDao) DB() gdb.DB {
	return g.DB(dao.group)
}

// Table returns the table name of the current DAO.
func (dao *NotesDao) Table() string {
	return dao.table
}

// Columns returns all column names of the current DAO.
func (dao *NotesDao) Columns() NotesColumns {
	return dao.columns
}

// Group returns the database configuration group name of the current DAO.
func (dao *NotesDao) Group() string {
	return dao.group
}

// Ctx creates and returns a Model for the current DAO. It automatically sets the context for the current operation.
func (dao *NotesDao) Ctx(ctx context.Context) *gdb.Model {
	model := dao.DB().Model(dao.table)
	for _, handler := range dao.handlers {
		model = handler(model)
	}
	return model.Safe().Ctx(ctx)
}

// Transaction wraps the transaction logic using function f.
// It rolls back the transaction and returns the error if function f returns a non-nil error.
// It commits the transaction and returns nil if function f returns nil.
//
// Note: Do not commit or roll back the transaction in function f,
// as it is automatically handled by this function.
func (dao *NotesDao) Transaction(ctx context.Context, f func(ctx context.Context, tx gdb.TX) error) (err error) {
	return dao.Ctx(ctx).Transaction(ctx, f)
}
