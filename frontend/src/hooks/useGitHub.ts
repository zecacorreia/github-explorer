'use client'

import { useState, useMemo } from 'react'
import { githubService, User, Repo } from '@/services/api'
import { AxiosError } from 'axios'

export const useGitHub = () => {
  const [user, setUser] = useState<User | null>(null)
  const [repos, setRepos] = useState<Repo[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [languageFilter, setLanguageFilter] = useState('')

  const filteredRepos = useMemo(() => {
    if (!languageFilter) return repos;

    return repos.filter(repo => 
      repo.language && repo.language.toLowerCase() === languageFilter.toLowerCase()
    );
  }, [repos, languageFilter]);

  const availableLanguages = useMemo(() => {
    const languages = repos
      .map(repo => repo.language)
      .filter((lang): lang is string => !!lang);
    
    return Array.from(new Set(languages));
  }, [repos]);

  const searchUser = async (username: string) => {
    setLoading(true)
    setError(null)
    setLanguageFilter('') 
    setUser(null)
    setRepos([])
    
    try {
      const [userData, reposData] = await Promise.all([
        githubService.getProfile(username),
        githubService.getRepos(username)
      ])

      setUser(userData)
      setRepos(reposData)

    } catch (err) {
      const axiosError = err as AxiosError;
      if (axiosError.response?.status === 404) {
        setError('Usuário não encontrado');
      } else {
        setError('Ocorreu um erro ao buscar os dados');
      }
      setUser(null)
      setRepos([])
    } finally {
      setLoading(false)
    }
  }

  return { 
    user, 
    repos: filteredRepos,
    allRepos: repos,
    loading, 
    error, 
    searchUser,
    languageFilter,
    setLanguageFilter,
    availableLanguages
  }
}