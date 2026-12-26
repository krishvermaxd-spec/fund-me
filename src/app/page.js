import React from 'react'
import BlurText from "@/components/BlurText";
import Link from 'next/link';


const page = () => {
  return (
    <>
      <section className="relative w-full overflow-hidden bg-linear-to-br from-[#2A22C9] via-[#4B3BE8] to-[#7B3FE4] text-white">
        <div className="absolute top-20 -right-20 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,120,200,0.55),transparent_70%)] md:top-28 md:-right-28 md:h-130 md:w-130" />
        <div className="absolute -bottom-24 left-[10%] h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(60,220,230,0.4),transparent_70%)] md:-bottom-40 md:left-[22%] md:h-155 md:w-155" />

        <div className="relative flex min-h-105 flex-col justify-center px-5 py-16 md:min-h-140 md:px-10">
          <h1 className="font-heading text-5xl font-light leading-none tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">
            <BlurText text="Your work," delay={120} animateBy="words" direction="top" />
            <BlurText text="powered by fans" delay={240} animateBy="words" direction="top" />
          </h1>
        </div>
      </section>


      <div className='flex flex-col items-center bg-white px-5 py-16 text-black'>
        <div className='w-full max-w-xl'>
          <h2 className='font-heading font-bold text-3xl md:text-5xl'>One link. Small tips. Big difference.</h2>
          <p className='py-3 text-base md:text-lg'>Supporters send a tip with a message straight from your page, and you keep doing what you love.</p>
        </div>
         <Link href={"/login"}>
        <button className='mt-4 cursor-pointer rounded-full bg-[#2A22C9] px-6 py-3 font-semibold text-white'>Start my page </button>
        </Link>
      </div>


      <div className='mx-auto my-8 w-11/12 max-w-5xl'>
        <h2 className='text-3xl md:text-5xl font-heading my-5'>How it works</h2>
        <div className='grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6'>
          <div className='rounded-2xl bg-gray-200 p-5 font-heading'>
            <h1 className='text-3xl py-2 text-[#2A22C9] font-bold'>1</h1>
            <h1 className='text-xl font-bold'>Create your page</h1>
            <p className='text-black my-3'>Log in, add your name, bio and a banner.</p>
          </div>
          <div className='rounded-2xl bg-gray-200 p-5 font-heading'>
            <h1 className='text-3xl py-2 text-[#2A22C9] font-bold'>2</h1>
            <h1 className='text-xl font-bold'>Share your link</h1>
            <p className='text-black my-3'>Put it in your bio, videos or posts.</p>
          </div>
          <div className='rounded-2xl bg-gray-200 p-5 font-heading'>
            <h1 className='text-3xl py-2 text-[#2A22C9] font-bold'>3</h1>
            <h1 className='text-xl font-bold'>Get tipped</h1>
            <p className='text-black my-3'>Fans pay and leave a message you can read.</p>
          </div>
        </div>
      </div>


      <div className="mx-auto my-8 flex w-11/12 max-w-5xl flex-col items-center rounded-2xl bg-blue-950 px-5 py-10 text-center">
        <h2 className="font-heading text-2xl font-light text-white md:text-4xl">
          Ready to start your page?
        </h2>
        <Link href={"/login"}>
        <button className="mt-6 cursor-pointer rounded-full bg-white px-6 py-3 font-semibold text-blue-900">
          Get started
        </button>
        </Link>
      </div>


    </>
  )
}

export default page
