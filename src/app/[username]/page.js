import Payment from '@/app/models/payment';
import PaymentForm from '@/components/PaymentForm';
import React from 'react';
import { notFound } from 'next/navigation';
import connectDb from '@/lib/connectDb';
import User from '@/app/models/user';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';


export default async function UserPage({ params }) {
  // const session = await getServerSession(authOptions);
  // if (!session) {
  //   redirect('/login');
  // }

  const { username } = await params;
   const session = await getServerSession(authOptions);
  if (!session) redirect(`/login?callbackUrl=${encodeURIComponent(`/${username}`)}`);
  await connectDb();
  const creator = await User.findOne({ username }).lean();
  if (!creator) notFound();
  const supporters = await Payment.find({
    to_user: creator._id.toString(),
    done: true,
  })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  const displayName = creator.name || creator.username;
  const canReceive = Boolean(creator.razorpayid && creator.razorpaysecret);


  return (
    <>
      <div>
        <div className='profile relative'>
          {creator.coverpic ? (
            <img src={creator.coverpic} alt="" className='h-72 w-full object-cover' />
          ) : (
            <div className='h-72 w-full bg-linear-to-br from-[#2A22C9] via-[#4B3BE8] to-[#7B3FE4]' />
          )}
          <div className='absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 border-2 border-white rounded-full'>
            {creator.profilepic ? (
              <img src={creator.profilepic} className='h-30 w-30 rounded-full object-cover' alt={displayName} />
            ) : (
              <div className='flex h-30 w-30 items-center justify-center rounded-full bg-[#F3D9C4] text-4xl font-bold'>
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

        </div>
        <div className='text-center mt-15'>
          <h1 className='mt-2 mx-5 text-2xl font-bold uppercase'>{username}</h1>
          <p className='text-gray-500'>Creating amazing content</p>
          <button className='bg-black text-white text-xs  py-2 px-4 rounded-2xl mt-2 cursor-pointer'>Become a member</button>
        </div>


        <div className='payments grid grid-cols-1 md:grid-cols-2 gap-5 mt-5 mb-5 w-11/12 md:w-3/4 mx-auto '>
          <div className='bg-gray-200 w-full rounded-2xl p-3'>
            <h2 className='text-2xl font-semibold'>Supporters</h2>
            <ul className='mt-2'>
              {supporters.length === 0 && (
                <li className='text-gray-500'>No supporters yet. Be the first to send a tip.</li>
              )}

              {supporters.map((s) => (
                <li key={s._id.toString()} className='py-2 px-3 bg-white rounded-lg mb-2'>
                  <div className='flex justify-between items-center'>
                    <span>{s.name}</span>
                    <span>₹{s.amount}</span>
                  </div>
                  {s.message && (
                    <div>
                      <span className='text-gray-500 text-sm'>Message: {s.message}</span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className='bg-gray-200 w-full rounded-2xl  p-3'>
            <h2 className='text-2xl font-semibold'>Make a Payment</h2>
            <PaymentForm creator={creator.username} canReceive={canReceive} />
          </div>
        </div>
      </div>
    </>
  );
}