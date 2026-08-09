'use client'

import { useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'

/**
 * Mantém a sessão do Supabase "quente": renova o token ao carregar a página
 * e sempre que o app volta do segundo plano (comum no celular, onde o token
 * expira enquanto o app está minimizado). Assim a primeira ação do usuário
 * já usa um token válido, evitando o "salva só na segunda tentativa".
 */
export function SessionWarmup() {
  useEffect(() => {
    const supabase = createClient()

    const renovar = () => {
      supabase.auth.getUser().catch(() => {})
    }

    renovar()

    const aoVoltar = () => {
      if (document.visibilityState === 'visible') renovar()
    }

    document.addEventListener('visibilitychange', aoVoltar)
    window.addEventListener('focus', renovar)

    return () => {
      document.removeEventListener('visibilitychange', aoVoltar)
      window.removeEventListener('focus', renovar)
    }
  }, [])

  return null
}
