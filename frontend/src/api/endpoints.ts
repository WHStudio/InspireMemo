// 对应 API 文档的接口定义
import { http } from './client'

export type User = { user_uuid: string; user_name: string; created_at: string }
export type Notebook = { notebook_uuid: string; notebook_name: string; created_at: string; updated_at?: string }
export type Note = { note_uuid: string; note_title: string; note_content?: string; notebook_uuid: string; created_at: string; updated_at?: string }

// 用户
export const apiRegister = (payload: { user_name: string; password1: string; password2: string }) => http.post('/user/register', payload) as unknown as Promise<{ user_uuid: string; user_name: string; created_at: string }>
export const apiLogin = (payload: { user_name: string; password: string }) => http.post('/user/login', payload) as unknown as Promise<{ token: string }>
export const apiProfile = () => http.get<User>('/account/profile') as unknown as Promise<User>
export const apiChangePwd = (payload: { password1: string; password2: string }) => http.post('/account/changepwd', payload) as unknown as Promise<null>

// 笔记本
export const apiCreateNotebook = (payload: { notebook_name: string }) => http.post('/notebook', payload) as unknown as Promise<Notebook>
export const apiListNotebook = () => http.get<{ list: Notebook[]; total: number }>('/notebook') as unknown as Promise<{ list: Notebook[]; total: number }>
export const apiGetNotebook = (uuid: string) => http.get<Notebook>(`/notebook/${uuid}`) as unknown as Promise<Notebook>
export const apiUpdateNotebook = (uuid: string, payload: { notebook_name: string }) => http.post(`/notebook/${uuid}`, payload) as unknown as Promise<Notebook>
export const apiDeleteNotebook = (uuid: string) => http.delete(`/notebook/${uuid}`) as unknown as Promise<null>

// 笔记
export const apiCreateNote = (payload: { note_title: string; note_content: string; notebook_uuid: string }) => http.post('/note', payload) as unknown as Promise<{ note_uuid: string; note_title: string; created_at: string }>
export const apiListNote = () => http.get<{ list: Note[]; total: number }>('/note') as unknown as Promise<{ list: Note[]; total: number }>
export const apiGetNote = (uuid: string) => http.get<Note>(`/note/${uuid}`) as unknown as Promise<Note>
export const apiUpdateNote = (uuid: string, payload: { note_title: string; note_content: string; notebook_uuid: string }) => http.post(`/note/${uuid}`, payload) as unknown as Promise<{ note_uuid: string; note_title: string; created_at: string; updated_at: string }>
export const apiDeleteNote = (uuid: string) => http.delete(`/note/${uuid}`) as unknown as Promise<null>

// AI
export const apiAIChat = (payload: { user_message: string }) => http.post<{ ai_message: string }>('/ai/chat', payload) as unknown as Promise<{ ai_message: string }>
