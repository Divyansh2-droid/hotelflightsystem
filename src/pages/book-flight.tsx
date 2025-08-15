import { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';

export default function BookFlight() {
  const router = useRouter();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [flights, setFlights] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Search flights from API
  const searchFlights = async () => {
    if (!from || !to || !date) {
      alert('Please fill all fields!');
      return;
    }

    setLoading(true);
    setFlights([]);

    try {
      const res = await axios.get('/api/flights', { params: { from, to, date } });
      if (res.data?.data && res.data.data.length > 0) {
        setFlights(res.data.data);
      } else {
        setFlights([]);
        alert('No flights found for the selected route/date.');
      }
    } catch (err: any) {
      console.error(err.response?.data || err.message);
      alert('Failed to fetch flights. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Navigate to booking page with flight details
  const bookFlight = (flight: any) => {
    router.push({
      pathname: '/booking',
      query: {
        airline: flight.airline?.name,
        iata: flight.flight?.iata,
        from: flight.departure?.airport,
        fromIata: flight.departure?.iata,
        to: flight.arrival?.airport,
        toIata: flight.arrival?.iata,
        departure: flight.departure?.scheduled,
        arrival: flight.arrival?.scheduled,
        price: flight.price,
      },
    });
  };

  return (
    <div
      className="min-h-screen bg-fixed bg-cover bg-center p-6"
      style={{ backgroundImage: "url('https://i.pinimg.com/736x/d5/e2/c3/d5e2c36297511c5a44d5f8e1fb93f766.jpg')" }}
    >
      <div className="max-w-6xl mx-auto bg-white bg-opacity-90 p-6 rounded-2xl shadow-xl backdrop-blur-md">
        <h1 className="text-4xl font-bold mb-10 text-center text-indigo-700 drop-shadow-lg">
          Book Your Flight
        </h1>

        {/* Search Inputs */}
        <div className="flex flex-col sm:flex-row gap-4 mb-10">
          <input
            type="text"
            placeholder="From (IATA Code)"
            value={from}
            onChange={(e) => setFrom(e.target.value.toUpperCase())}
            className="border border-gray-300 p-3 rounded flex-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-800"
          />
          <input
            type="text"
            placeholder="To (IATA Code)"
            value={to}
            onChange={(e) => setTo(e.target.value.toUpperCase())}
            className="border border-gray-300 p-3 rounded flex-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-800"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border border-gray-300 p-3 rounded flex-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-800"
          />
          <button
            onClick={searchFlights}
            className="bg-indigo-600 text-white px-6 py-3 rounded hover:bg-indigo-700 transition-colors font-semibold"
          >
            {loading ? 'Searching...' : 'Search Flights'}
          </button>
        </div>

        {/* Loading */}
        {loading && <p className="text-center text-gray-700 font-medium animate-pulse">Loading flights...</p>}

        {/* Flight Results */}
        {flights.length > 0 ? (
          <ul className="grid gap-6 md:grid-cols-2">
            {flights.map((flight, idx) => (
              <li
                key={idx}
                className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-shadow transform hover:-translate-y-1 duration-300"
              >
                {/* Ticket Header */}
                <div className="bg-indigo-600 text-white p-4 flex justify-between items-center">
                  <h2 className="text-lg font-bold">{flight.airline?.name}</h2>
                  <span className="font-semibold">{flight.flight?.iata}</span>
                </div>

                {/* Ticket Body */}
                <div className="p-4 flex justify-between border-b border-dashed border-gray-300">
                  <div className="flex flex-col">
                    <span className="font-medium text-gray-700">From</span>
                    <span className="text-gray-900 font-semibold">{flight.departure?.airport}</span>
                    <span className="text-gray-500 text-sm">{new Date(flight.departure?.scheduled).toLocaleString()}</span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="font-medium text-gray-700">To</span>
                    <span className="text-gray-900 font-semibold">{flight.arrival?.airport}</span>
                    <span className="text-gray-500 text-sm">{new Date(flight.arrival?.scheduled).toLocaleString()}</span>
                  </div>
                </div>

                {/* Ticket Footer */}
                <div className="p-4 flex justify-between items-center">
                  {flight.price && (
                    <span className="bg-green-100 text-green-800 px-4 py-2 rounded font-semibold">
                      ₹{flight.price.toLocaleString()}
                    </span>
                  )}
                  <button
                    onClick={() => bookFlight(flight)}
                    className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 transition-colors font-semibold"
                  >
                    Book Now
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          !loading && <p className="text-center text-gray-700 text-lg mt-4">No flights found</p>
        )}
      </div>
    </div>
  );
}
