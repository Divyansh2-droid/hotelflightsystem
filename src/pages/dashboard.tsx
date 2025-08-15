import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/context/AuthContext';
import { CalendarDays, Hotel, XCircle } from 'lucide-react';

interface Booking {
  id: string;
  hotel_name: string;
  check_in_date: string;
  check_out_date: string;
  status: string;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    supabase
      .from<Booking>('bookings')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) setBookings(data);
        setLoading(false);
      });
  }, [user]);

  const cancelBooking = async (id: string) => {
    await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', id);
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b))
    );
  };

  if (!user) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen text-center">
        <p className="text-lg text-gray-600">Please log in to see your dashboard.</p>
      </main>
    );
  }

  return (
    <main className="container mx-auto p-6">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">Your Bookings</h1>

      {loading && (
        <p className="text-gray-500 animate-pulse">Loading bookings...</p>
      )}

      {!loading && bookings.length === 0 && (
        <div className="flex flex-col items-center text-center py-12">
          <Hotel size={48} className="text-gray-400 mb-4" />
          <p className="text-gray-500">No bookings found. Start exploring!</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {bookings.map((booking) => (
          <div
            key={booking.id}
            className="bg-white shadow-lg rounded-xl p-5 border border-gray-100 hover:shadow-xl transition"
          >
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              {booking.hotel_name}
            </h2>

            <div className="flex items-center gap-2 text-gray-600 mb-1">
              <CalendarDays size={18} />
              <span>
                From: {new Date(booking.check_in_date).toLocaleDateString()}
              </span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <CalendarDays size={18} />
              <span>
                To: {new Date(booking.check_out_date).toLocaleDateString()}
              </span>
            </div>

            <div className="mt-4">
              <span
                className={`px-3 py-1 text-sm rounded-full ${
                  booking.status === 'cancelled'
                    ? 'bg-red-100 text-red-700'
                    : booking.status === 'confirmed'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}
              >
                {booking.status}
              </span>
            </div>

            {booking.status !== 'cancelled' && (
              <button
                onClick={() => cancelBooking(booking.id)}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
              >
                <XCircle size={18} />
                Cancel Booking
              </button>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
