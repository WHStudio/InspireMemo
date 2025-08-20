// =================================================================================
// Code generated and maintained by GoFrame CLI tool. DO NOT EDIT.
// =================================================================================

package accounts

import (
	"context"

	"backend/api/accounts/v1"
)

type IAccountsV1 interface {
	Profile(ctx context.Context, req *v1.ProfileReq) (res *v1.ProfileRes, err error)
	Changepwd(ctx context.Context, req *v1.ChangepwdReq) (res *v1.ChangepwdRes, err error)
}
