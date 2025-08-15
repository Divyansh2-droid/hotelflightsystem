// pages/confirmation.tsx

import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function Confirmation() {
  const router = useRouter();
  const query = router.query;

  const [showCheck, setShowCheck] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowCheck(true), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className="min-h-screen bg-fixed bg-cover bg-center flex items-center justify-center p-6"
      style={{ backgroundImage: "url('https://i.pinimg.com/736x/d5/e2/c3/d5e2c36297511c5a44d5f8e1fb93f766.jpg')" }}
    >
      <div className="max-w-3xl w-full bg-white bg-opacity-90 p-8 rounded-2xl shadow-xl backdrop-blur-md text-center">
        {/* Animated Checkmark */}
        <div className="flex justify-center mb-6">
          <div
            className={`w-20 h-20 border-4 border-green-500 rounded-full flex items-center justify-center transform transition-transform duration-500 ${
              showCheck ? 'scale-100' : 'scale-0'
            }`}
          >
            <svg
              className="w-10 h-10 text-green-500"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-green-700 mb-4">
          Booking Confirmed!
        </h1>
        <p className="text-gray-700 mb-6">
          Thank you, {query.name}! Your flight has been successfully booked.
        </p>

        {/* Ticket Summary */}
        <div className="border rounded-2xl overflow-hidden shadow-lg mb-6">
          <div className="bg-indigo-600 text-white p-4 flex justify-between items-center">
            <h2 className="text-lg font-bold">{query.airline}</h2>
            <span className="font-semibold">{query.iata}</span>
          </div>

          <div className="p-6 flex justify-between border-b border-dashed border-gray-300">
            <div className="flex flex-col">
              <span className="font-medium text-gray-700">From</span>
              <span className="text-gray-900 font-semibold">{query.from}</span>
              <span className="text-gray-500 text-sm">{query.fromIata}</span>
              <span className="text-gray-500 text-sm">
                {query.departure ? new Date(query.departure as string).toLocaleString() : ''}
              </span>
            </div>
            <div className="flex flex-col text-right">
              <span className="font-medium text-gray-700">To</span>
              <span className="text-gray-900 font-semibold">{query.to}</span>
              <span className="text-gray-500 text-sm">{query.toIata}</span>
              <span className="text-gray-500 text-sm">
                {query.arrival ? new Date(query.arrival as string).toLocaleString() : ''}
              </span>
            </div>
          </div>

          <div className="p-4 flex justify-between items-center">
            <span className="bg-green-100 text-green-800 px-4 py-2 rounded font-semibold">
              ₹{query.price}
            </span>
          </div>
        </div>

        <button
          onClick={() => router.push('/')}
          className="bg-indigo-600 text-white px-6 py-3 rounded hover:bg-indigo-700 transition-colors font-semibold"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}
