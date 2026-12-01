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
}
