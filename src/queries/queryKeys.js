// One place for every query key, so invalidation is precise and typo-free.
export const queryKeys = {
  config: ['config'],
  companySettings: ['companySettings'],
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
  scrub: {
    all: ['scrub'],
    features: ['scrub', 'features'],
    jobs: {
      all: ['scrub', 'jobs'],
      list: (params) => ['scrub', 'jobs', 'list', params],
      detail: (id) => ['scrub', 'jobs', 'detail', id],
    },
  },
  bla: {
    all: ['bla'],
    bank: (params) => ['bla', 'bank', params],
    summary: (params) => ['bla', 'summary', params],
    areaCodes: (params) => ['bla', 'areaCodes', params],
    usage: (params) => ['bla', 'usage', params],
    exports: ['bla', 'exports'],
  },
  tcpa: {
    all: ['tcpa'],
    usage: (params) => ['tcpa', 'usage', params],
  },
}
