"use client";

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import CartIcon from './CartIcon'
import { getApiErrorMessage, getApiUrl } from '@/lib/api'

const Navbar = () => {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    let controller

    async function loadUser() {
      controller?.abort()
      controller = new AbortController()
      const { signal } = controller
      setAuthLoading(true)
      setAuthError('')

      try {
        const response = await fetch("http://localhost:3000/api/auth/me", {
          cache: 'no-store',
          credentials: 'include',
          signal,
        })

        if (response.status === 401) {
          setUser(null)
          return
        }

        if (!response.ok) {
          throw new Error(await getApiErrorMessage(response, 'Could not load account'))
        }

        const payload = await response.json()
        setUser(payload.user ?? null)
      } catch (error) {
        if (error.name !== 'AbortError' && !signal.aborted) {
          setAuthError(error.message || 'Could not load account')
        }
      } finally {
        if (!signal.aborted) setAuthLoading(false)
      }
    }

    loadUser()
    window.addEventListener('auth-state-changed', loadUser)
    return () => {
      window.removeEventListener('auth-state-changed', loadUser)
      controller?.abort()
    }
  }, [])

  async function handleLogout() {
    setAuthError('')
    setLoggingOut(true)

    try {
      const response = await fetch(getApiUrl('auth/logout'), {
        method: 'POST',
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error(await getApiErrorMessage(response, 'Could not log out'))
      }

      setUser(null)
    } catch (error) {
      setAuthError(error.message || 'Could not log out')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <header className='fixed top-0 z-50 flex w-full items-center justify-between bg-background/90 px-4 py-4 backdrop-blur sm:px-6'>
      <Link href={'/'} className='flex items-center gap-2'>
        <Image src={'/images/z-mark.png'} height={30} width={30} alt='z-mark' />
        <span>Zane Shop</span>
      </Link>
      <nav className='flex items-center gap-4 sm:gap-5'>
        {['Home', 'Products'].map((item, i) => (
          <Link href={i === 0 ? '/' : `/${item.toLocaleLowerCase()}`} key={i} className='hover:text-foreground/70'>{item}</Link>
        ))}
        <CartIcon />
        {!authLoading && (user ? (
          <div className='flex items-center gap-3'>
            <span className='max-w-32 truncate' title={user.name}>{user.name}</span>
            <button
              type='button'
              onClick={handleLogout}
              disabled={loggingOut}
              className='hover:text-foreground/70 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer'
            >
              {loggingOut ? 'Logging out...' : 'Logout'}
            </button>
          </div>
        ) : (
          <Link href='/login' className='hover:text-foreground/70'>Login</Link>
        ))}
        {/* {authError && <span role='alert' className='text-xs text-red-500'>{authError}</span>} */}
      </nav>
    </header>
  )
}

export default Navbar