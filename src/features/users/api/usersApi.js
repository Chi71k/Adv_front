export function createUsersApi(http) {
  return {
    fetchUsers: () => http.get('/users'),
    changeRole: (id, role) => http.patch(`/users/${id}/role`, { role }),
  };
}
