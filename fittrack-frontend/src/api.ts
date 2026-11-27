export type Role = 'ADMIN' | 'STAFF' | 'MEMBER';
export type Profile = { sub?: string; id?: string; email: string; role: Role; fullName?: string };
export type User = { id: string; email: string; fullName: string; role: Role; isActive: boolean };
export type Member = { id: number; fullName: string; email: string; isActive: boolean };
export type Plan = { id: number; name: string; description: string; durationDays: number; price: number; isActive: boolean };
export type Subscription = { id: number; memberId: number; planId: number; startDate: string; endDate: string; status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED'; member?: Member; plan?: Plan };
export type AccessLog = { id: number; memberId: number | null; status: 'GRANTED' | 'DENIED'; reason: string; accessedAt: string; member?: Member | null };

const defaultBase = 'http://localhost:3000';
export function getApiBase() { return import.meta.env.VITE_API_URL || defaultBase; }

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('fittrack-token');
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(`${getApiBase()}${path}`, { ...options, headers });
  if (!response.ok) {
    const body = await response.json().catch(() => ({})) as { message?: string | string[] };
    const message = Array.isArray(body.message) ? body.message.join(', ') : body.message;
    throw new Error(message || `Request failed with ${response.status}`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  login: (email: string, password: string) => request<{ access_token: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  profile: () => request<Profile>('/auth/profile'),
  users: () => request<User[]>('/auth/users'),
  createUser: (body: Omit<User, 'id'> & { password: string }) => request<User>('/auth/users', { method: 'POST', body: JSON.stringify(body) }),
  updateUser: (id: string, body: Partial<Omit<User, 'id'>> & { password?: string }) => request<User>(`/auth/users/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteUser: (id: string) => request<void>(`/auth/users/${id}`, { method: 'DELETE' }),
  members: () => request<Member[]>('/members'),
  memberMe: () => request<Member>('/members/me'),
  createMember: (body: Pick<Member, 'fullName' | 'email'> & { isActive?: boolean }) => request<Member>('/members', { method: 'POST', body: JSON.stringify(body) }),
  updateMember: (id: number, body: Partial<Pick<Member, 'fullName' | 'email' | 'isActive'>>) => request<Member>(`/members/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteMember: (id: number) => request<void>(`/members/${id}`, { method: 'DELETE' }),
  plans: () => request<Plan[]>('/plans'),
  createPlan: (body: Omit<Plan, 'id'>) => request<Plan>('/plans', { method: 'POST', body: JSON.stringify(body) }),
  updatePlan: (id: number, body: Partial<Omit<Plan, 'id'>>) => request<Plan>(`/plans/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deletePlan: (id: number) => request<void>(`/plans/${id}`, { method: 'DELETE' }),
  subscriptions: () => request<Subscription[]>('/subscriptions'),
  memberSubscriptions: () => request<Subscription[]>('/subscriptions/me'),
  createSubscription: (body: Omit<Subscription, 'id' | 'member' | 'plan'>) => request<Subscription>('/subscriptions', { method: 'POST', body: JSON.stringify(body) }),
  updateSubscription: (id: number, body: Partial<Omit<Subscription, 'id' | 'member' | 'plan'>>) => request<Subscription>(`/subscriptions/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteSubscription: (id: number) => request<void>(`/subscriptions/${id}`, { method: 'DELETE' }),
  accessLogs: () => request<AccessLog[]>('/access-logs'),
  memberAccessLogs: () => request<AccessLog[]>('/access-logs/me'),
  checkIn: (memberId: number) => request<AccessLog>('/access-logs/check-in', { method: 'POST', body: JSON.stringify({ memberId }) }),
  memberCheckIn: () => request<AccessLog>('/access-logs/me/check-in', { method: 'POST', body: JSON.stringify({}) }),
};
