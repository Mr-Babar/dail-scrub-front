// One place for every query key, so invalidation is precise and typo-free.
export const queryKeys = {
  users: {
    all: ['users'],
    list: (params) => ['users', 'list', params],
    detail: (id) => ['users', 'detail', id],
  },
  branches: {
    all: ['branches'],
    list: (params) => ['branches', 'list', params],
    options: ['branches', 'options'],
  },
  rbac: {
    all: ['rbac'],
    catalog: ['rbac', 'catalog'],
    roles: {
      all: ['rbac', 'roles'],
      list: (params) => ['rbac', 'roles', 'list', params],
    },
    userRoles: {
      all: ['rbac', 'userRoles'],
      detail: (userId) => ['rbac', 'userRoles', userId],
    },
  },
  audit: {
    all: ['audit'],
    list: (params) => ['audit', 'list', params],
  },
}
