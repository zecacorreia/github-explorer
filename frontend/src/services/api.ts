import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';

export interface User {
  login: string;
  avatar_url: string;
  name: string;
  bio: string;
  followers: number;
  following: number;
  public_repos: number;
  html_url: string;
}

export interface Repo {
  id: number;
  name: string;
  description: string;
  html_url: string;
  language: string;
  stargazers_count: number;
}

const api: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api', 
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response.data; 
  },
  (error: AxiosError) => {
    if (error.response) {
      console.error(`Erro na API: ${error.response.status} - ${error.response.statusText}`);
    } else {
      console.error('Erro de conexão ou timeout');
    }
    return Promise.reject(error);
  }
);

export const githubService = {
  getProfile: (username: string) => 
    api.get<User>(`/github/profile/${username}`) as unknown as Promise<User>,

  getRepos: (username: string) => 
    api.get<Repo[]>(`/github/repos/${username}`) as unknown as Promise<Repo[]>,

  getReposByLanguage: (username: string, language: string) => 
    api.get<Repo[]>(`/github/repos/${username}/by-language`, {
      params: { language }
    }) as unknown as Promise<Repo[]>,

  searchUsers: (query: string) => 
    api.get<{ items: User[] }>(`/github/search`, {
      params: { q: query }
    }) as unknown as Promise<{ items: User[] }>
};

export const favoritesService = {
  getFavorites: () => 
    api.get<User[]>('/favorites') as unknown as Promise<User[]>,

  addFavorite: (username: string) => 
    api.post<User>(`/favorites/${username}`) as unknown as Promise<User>,

  removeFavorite: (username: string) => 
    api.delete<void>(`/favorites/${username}`) as unknown as Promise<void>,

  checkFavorite: (username: string) => 
    api.get<boolean>(`/favorites/check`, {
      params: { username }
    }) as unknown as Promise<boolean>
};