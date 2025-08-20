// ==========================================================================
// Code generated and maintained by GoFrame CLI tool. DO NOT EDIT.
// ==========================================================================

package internal

import (
	"context"

	"github.com/gogf/gf/v2/database/gdb"
	"github.com/gogf/gf/v2/frame/g"
)

// NotebooksDao is the data access object for the table notebooks.
type NotebooksDao struct {
	table    string             // table is the underlying table name of the DAO.
	group    string             // group is the database configuration group name of the current DAO.
	columns  NotebooksColumns   // columns contains all the column names of Table for convenient usage.
	handlers []gdb.ModelHandler // handlers for customized model modification.
}

// NotebooksColumns defines and stores column names for the table notebooks.
type NotebooksColumns struct {
	Id        string // 内部笔记本ID
	Uuid      string // 对外笔记本UUID
	UserId    string // 内部用户ID
	Name      string // 笔记本名称
	CreatedAt string // 创建时间
	UpdatedAt string // 更新时间
	DeletedAt string // 删除时间
}

// notebooksColumns holds the columns for the table notebooks.
var notebooksColumns = NotebooksColumns{
	Id:        "id",
	Uuid:      "uuid",
	UserId:    "user_id",
	Name:      "name",
	CreatedAt: "created_at",
	UpdatedAt: "updated_at",
	DeletedAt: "deleted_at",
}

// NewNotebooksDao creates and returns a new DAO object for table data access.
func NewNotebooksDao(handlers ...gdb.ModelHandler) *NotebooksDao {
	return &NotebooksDao{
		group:    "default",
		table:    "notebooks",
		columns:  notebooksColumns,
		handlers: handlers,
	}
}

// DB retrieves and returns the underlying raw database management object of the current DAO.
func (dao *NotebooksDao) DB() gdb.DB {
	return g.DB(dao.group)
}

// Table returns the table name of the current DAO.
func (dao *NotebooksDao) Table() string {
	return dao.table
}

// Columns returns all column names of the current DAO.
func (dao *NotebooksDao) Columns() NotebooksColumns {
	return dao.columns
}

// Group returns the database configuration group name of the current DAO.
func (dao *NotebooksDao) Group() string {
	return dao.group
}

// Ctx creates and returns a Model for the current DAO. It automatically sets the context for the current operation.
func (dao *NotebooksDao) Ctx(ctx context.Context) *gdb.Model {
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
func (dao *NotebooksDao) Transaction(ctx context.Context, f func(ctx context.Context, tx gdb.TX) error) (err error) {
	return dao.Ctx(ctx).Transaction(ctx, f)
}
