"use client"
import Link from 'next/link'
import React from 'react'
import { useState } from 'react'
import { useSession, signIn, signOut } from "next-auth/react"

const Navbar = () => {
  const { data: session } = useSession()
  const [showdropdown, setShowdropdown] = useState(false)
  // if(session) {
  //   return <>
  //     Signed in as {session.user.email} <br/>
  //     <button onClick={() => signOut()}>Sign out</button>
  //   </>
  // }
  return (
    <nav className='bg-[#2A22C9] sticky top-0 z-50'>
      <div className='flex items-center justify-between text-white font-heading font-bold my-2 mx-3'>
        <div>
          <Link href={"/"}>
            <button className='cursor-pointer tracking-widest'>FUND ME</button>
          </Link>
        </div>


        <div className='flex items-center gap-3'>
          {session &&
            <>
              <div className='relative text-black'>
                <button onClick={() => setShowdropdown(!showdropdown)} id="dropdownDefaultButton" data-dropdown-toggle="dropdown" className="inline-flex items-center justify-center text-white bg-brand box-border border border-transparent hover:bg-brand-strong  shadow-xs leading-5 rounded-base text-sm px-4 py-2.5 focus:outline-none rounded-full" type="button" onBlur={() => setTimeout(() => setShowdropdown(false), 500)}>
                  {`Welcome, ${session.user.name}`}
                  <svg className="w-4 h-4 ms-1.5 -me-0.5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m19 9-7 7-7-7" /></svg>
                </button>


                <div id="dropdown" className={`z-10 absolute right-0 top-full mt-2  bg-white/90 border border-default-medium rounded-base shadow-lg w-44 ${showdropdown ? "" : "hidden"}`}>
                  <ul className="p-2 text-sm text-body font-medium" aria-labelledby="dropdownDefaultButton">
                    <li>
                      <Link href="/dashboard" className="inline-flex items-center w-full p-2 hover:bg-neutral-tertiary-medium hover:text-heading rounded">Dashboard</Link>
                    </li>
                    <Link href={`/${session.user.username}`} className="block rounded p-2 hover:bg-gray-100">
                      Your page
                    </Link>
                    <li>
                      <Link href="#" onClick={() => signOut()} className="inline-flex items-center w-full p-2 hover:bg-neutral-tertiary-medium hover:text-heading rounded">Sign out</Link>
                    </li>
                  </ul>
                </div>
              </div>
            </>
          }




          {!session &&
            <Link href={"/login"}>
              <button className='cursor-pointer rounded-full border border-white/80 px-3 py-1'>Login</button>
            </Link>}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
