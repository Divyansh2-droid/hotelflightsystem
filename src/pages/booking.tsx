import { useState } from 'react';
import { useRouter } from 'next/router';

export default function BookingPage() {
  const router = useRouter();
  const query = router.query;

  // Passenger info state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const confirmBooking = () => {
    if (!name || !email || !phone) {
      alert('Please fill all passenger details!');
      return;
    }

    alert(`Booking confirmed for ${name} on flight ${query.airline} (${query.iata})!
From: ${query.from} (${query.fromIata})
To: ${query.to} (${query.toIata})
Departure: ${new Date(query.departure as string).toLocaleString()}
Arrival: ${new Date(query.arrival as string).toLocaleString()}
Price: ₹${query.price}`);

    // You can redirect to a success page here
    router.push('/');
  };

  return (
    <div
      className="min-h-screen bg-fixed bg-cover bg-center p-6"
      style={{ backgroundImage: "url('https://i.pinimg.com/736x/d5/e2/c3/d5e2c36297511c5a44d5f8e1fb93f766.jpg')" }}
    >
      <div className="max-w-4xl mx-auto bg-white bg-opacity-90 p-8 rounded-2xl shadow-xl backdrop-blur-md">
        <h1 className="text-4xl font-bold mb-8 text-center text-indigo-700 drop-shadow-lg">
          Confirm Your Booking
        </h1>

        {/* Flight Ticket */}
        <div className="border rounded-2xl overflow-hidden shadow-lg mb-8">
          <div className="bg-indigo-600 text-white p-4 flex justify-between items-center">
            <h2 className="text-lg font-bold">{query.airline}</h2>
            <span className="font-semibold">{query.iata}</span>
          </div>

          <div className="p-6 flex justify-between border-b border-dashed border-gray-300">
            <div className="flex flex-col">
              <span className="font-medium text-gray-700">From</span>
              <span className="text-gray-900 font-semibold">{query.from}</span>
              <span className="text-gray-500 text-sm">{query.fromIata}</span>
              <span className="text-gray-500 text-sm">{query.departure ? new Date(query.departure as string).toLocaleString() : ''}</span>
            </div>
            <div className="flex flex-col text-right">
              <span className="font-medium text-gray-700">To</span>
              <span className="text-gray-900 font-semibold">{query.to}</span>
              <span className="text-gray-500 text-sm">{query.toIata}</span>
              <span className="text-gray-500 text-sm">{query.arrival ? new Date(query.arrival as string).toLocaleString() : ''}</span>
            </div>
          </div>

          <div className="p-4 flex justify-between items-center">
            <span className="bg-green-100 text-green-800 px-4 py-2 rounded font-semibold">
              ₹{query.price}
            </span>
          </div>
        </div>

        {/* Passenger Details Form */}
        <div className="space-y-4 mb-8">
          <input
            type="text"
            placeholder="Passenger Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="tel"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <button
          onClick={confirmBooking}
          className="w-full bg-indigo-600 text-white px-6 py-3 rounded hover:bg-indigo-700 transition-colors font-semibold"
        >
          Confirm Booking
        </button>
      </div>
    </div>
  );
}
