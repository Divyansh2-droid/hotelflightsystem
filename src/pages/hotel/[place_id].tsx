import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useAuth } from '@/context/AuthContext';

interface Hotel {
  place_id: string;
  name: string;
  vicinity: string;
  rating?: number;
  user_ratings_total?: number;
  photos?: { photo_reference: string }[];
  types?: string[];
  description?: string;

  // Google Places sometimes returns price info in different shapes depending on product tier.
  // We'll support a few optional fields and gracefully fall back.
  price_level?: number;        // 0–4 (Google Places)
  current_price?: {
    price: number;
    formatted_price?: string;
    currency?: string;
  };
  // Some responses/vendors put an approximate price/numeric
  price?: number;
}

const amenitiesMap: Record<string, { label: string; icon: JSX.Element }> = {
  spa: { label: 'Spa', icon: <span>🧖‍♀️</span> },
  gym: { label: 'Gym', icon: <span>🏋️‍♂️</span> },
  parking: { label: 'Parking', icon: <span>🅿️</span> },
  pool: { label: 'Pool', icon: <span>🏊‍♂️</span> },
  restaurant: { label: 'Restaurant', icon: <span>🍽️</span> },
  bar: { label: 'Bar', icon: <span>🍹</span> },
  wifi: { label: 'Wi-Fi', icon: <span>📶</span> },
};

function nightsBetween(start: Date | null, end: Date | null) {
  if (!start || !end) return 0;
  const ms = end.getTime() - start.getTime();
  const n = Math.floor(ms / (1000 * 60 * 60 * 24));
  return n > 0 ? n : 0;
}

function formatMoney(amount: number, currency = 'USD') {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);
  } catch {
    // fallback if currency not supported in runtime
    return `$${amount.toFixed(0)}`;
  }
}

function deriveNightlyRate(hotel: Hotel): { rate: number; currency: string } {
  // 1) True nightly price if present
  if (hotel.current_price?.price) {
    const cur = hotel.current_price.currency || 'USD';
    return { rate: hotel.current_price.price, currency: cur };
  }
  if (typeof hotel.price === 'number') {
    return { rate: hotel.price, currency: 'USD' };
  }

  // 2) Map price_level (0–4) to an approximate nightly rate
  // Adjust these defaults as you like.
  const map = [80, 120, 180, 260, 340]; // index = price_level
  const lvl = typeof hotel.price_level === 'number' && hotel.price_level >= 0 && hotel.price_level <= 4
    ? hotel.price_level
    : 2;
  return { rate: map[lvl], currency: 'USD' };
}

export default function HotelDetail() {
  const router = useRouter();
  const { place_id } = router.query as { place_id?: string };
  const { user } = useAuth();

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Booking state
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null]);
  const [guests, setGuests] = useState(2);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    if (!place_id) return;

    let active = true;
    setLoading(true);
    setError('');

    (async () => {
      try {
        const res = await axios.get('/api/googlePlaceDetails', { params: { place_id } });
        if (!active) return;
        setHotel(res.data.result);
      } catch (e) {
        if (!active) return;
        setError('Failed to fetch hotel details.');
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => { active = false; };
  }, [place_id]);

  const [checkIn, checkOut] = dateRange;
  const nights = nightsBetween(checkIn, checkOut);
  const { rate: nightlyRate, currency } = deriveNightlyRate(hotel || {} as Hotel);
  const total = nights > 0 ? nightlyRate * nights : 0;

  async function handleBooking(e: React.FormEvent) {
    e.preventDefault();
    setBookingError('');

    if (!user) {
      alert('Please login to book this hotel.');
      router.push('/login');
      return;
    }
    if (!checkIn || !checkOut || nights <= 0) {
      setBookingError('Please select a valid date range.');
      return;
    }

    setBookingLoading(true);
    try {
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hotelName: hotel?.name,
          checkIn: checkIn.toISOString(),
          checkOut: checkOut.toISOString(),
          guests,
          userId: user.id,
          nightlyRate,
          currency,
          total,
          nights,
          placeId: hotel?.place_id,
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url; // Stripe redirect
      } else {
        setBookingError(data.error || 'Failed to start payment.');
        setBookingLoading(false);
      }
    } catch (err) {
      console.error(err);
      setBookingError('Error processing booking.');
      setBookingLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="container mx-auto p-6 min-h-screen flex items-center justify-center">
        <p className="text-xl text-indigo-600">Loading hotel details...</p>
      </main>
    );
  }

  if (error || !hotel) {
    return (
      <main className="container mx-auto p-6 min-h-screen flex items-center justify-center">
        <p className="text-red-600 text-xl">{error || 'Hotel not found'}</p>
      </main>
    );
  }

  return (
    <main className="container mx-auto p-6 max-w-6xl font-sans min-h-screen">
      {/* Header */}
      <div className="mb-2 flex items-center gap-3">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">{hotel.name}</h1>
        {typeof hotel.rating === 'number' && (
          <div className="flex items-center gap-2 bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full">
            <span className="text-sm font-semibold">⭐ {hotel.rating.toFixed(1)}</span>
            {hotel.user_ratings_total ? (
              <span className="text-xs text-yellow-900">({hotel.user_ratings_total})</span>
            ) : null}
          </div>
        )}
      </div>
      <p className="text-gray-600 mb-6">{hotel.vicinity}</p>

      {/* Media + Booking Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Photos + Details */}
        <div className="lg:col-span-2">
          {/* Photo Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
            {hotel.photos?.slice(0, 6).map((photo, i) => (
              <img
                key={i}
                src={`https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${photo.photo_reference}&key=${process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY}`}
                alt={`${hotel.name} photo ${i + 1}`}
                className="rounded-lg shadow object-cover w-full h-40 md:h-48"
              />
            ))}
            {!hotel.photos?.length && (
              <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center text-gray-500">
                No photos available
              </div>
            )}
          </div>

          {/* Amenities */}
          <section className="mb-8">
            <h2 className="text-xl md:text-2xl font-semibold mb-3">Amenities</h2>
            <div className="flex flex-wrap gap-3">
              {hotel.types?.filter((t) => amenitiesMap[t])?.length ? (
                hotel.types!
                  .filter((type) => amenitiesMap[type])
                  .map((type) => (
                    <div
                      key={type}
                      className="flex items-center space-x-2 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full shadow-sm"
                    >
                      <span className="text-lg">{amenitiesMap[type].icon}</span>
                      <span className="font-medium text-sm">{amenitiesMap[type].label}</span>
                    </div>
                  ))
              ) : (
                <p className="text-gray-500">No amenities information available.</p>
              )}
            </div>
          </section>

          {/* About */}
          <section className="mb-10">
            <h2 className="text-xl md:text-2xl font-semibold mb-3">About the Hotel</h2>
            <p className="text-gray-700 leading-relaxed">
              {hotel.description || 'No description available for this hotel.'}
            </p>
          </section>
        </div>

        {/* Booking Card */}
        <aside className="lg:col-span-1">
          <div className="sticky top-6">
            <div className="rounded-2xl border border-gray-200 shadow-xl p-6 bg-white">
              {/* Price Summary */}
              <div className="mb-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-gray-900">
                    {formatMoney(nightlyRate, currency)}
                  </span>
                  <span className="text-gray-500">/ night</span>
                </div>
                {nights > 0 && (
                  <p className="text-sm text-gray-600 mt-1">
                    {nights} {nights === 1 ? 'night' : 'nights'} • {guests} {guests === 1 ? 'guest' : 'guests'}
                  </p>
                )}
              </div>

              {/* Date Range Picker */}
              <label className="block text-sm font-semibold text-gray-700 mb-2">Dates</label>
              <div className="flex items-center gap-2 mb-4">
                <div className="relative w-full">
                   <DatePicker
      selected={checkIn}
      onChange={(update) => {
        // update is [start, end] when selectsRange is true
        setDateRange(update as [Date | null, Date | null]);
      }}
      startDate={checkIn}
      endDate={checkOut}
      selectsRange
      minDate={new Date()}
      placeholderText="Select date range"
      className="w-full pl-4 pr-6 py-3 rounded-lg border border-gray-400 text-gray-900 text-base placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-indigo-500 shadow-md"
      calendarClassName="!z-50"
    />
                  {/* Calendar icon */}
                  <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Guests */}
             <label className="block text-sm font-semibold text-gray-700 mb-2">Guests</label>
<div className="mb-6">
  <input
    type="number"
    min={1}
    max={10}
    value={guests}
    onChange={(e) =>
      setGuests(Math.max(1, Math.min(10, Number(e.target.value) || 1)))
    }
    className="w-full px-4 py-3 rounded-lg border border-gray-400 text-gray-900 text-base placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-indigo-500 shadow-md"
    placeholder="Enter number of guests"
  />
</div>


              {/* Cost Breakdown */}
             <div className="mb-4 border-t border-gray-300 pt-4 text-sm text-gray-900">
  <div className="flex justify-between mb-2">
    <span className="font-medium">
      {formatMoney(nightlyRate, currency)} × {nights} night{nights === 1 ? '' : 's'}
    </span>
    <span className="font-semibold text-indigo-600">
      {nights > 0 ? formatMoney(nightlyRate * nights, currency) : '—'}
    </span>
  </div>
                {/* Example fee (optional) */}
                <div className="flex justify-between mb-2 text-gray-600">
                  <span>Service fee</span>
                  <span>{nights > 0 ? formatMoney(Math.round(nightlyRate * nights * 0.08), currency) : '—'}</span>
                </div>
                <div className="flex justify-between font-semibold border-t border-gray-200 pt-2">
                  <span>Total</span>
                  <span>
                    {nights > 0
                      ? formatMoney(Math.round(nightlyRate * nights * 1.08), currency)
                      : '—'}
                  </span>
                </div>
              </div>

              {/* Mini Summary */}
              {checkIn && checkOut && nights > 0 && (
                <div className="mb-4 text-xs text-gray-600 bg-gray-50 rounded-lg p-3">
                  <div>Check-in: <strong>{checkIn.toDateString()}</strong></div>
                  <div>Check-out: <strong>{checkOut.toDateString()}</strong></div>
                  <div>Nights: <strong>{nights}</strong> • Guests: <strong>{guests}</strong></div>
                </div>
              )}

              {/* Book Button */}
              <form onSubmit={handleBooking}>
                {bookingError && (
                  <p className="text-red-600 text-sm mb-3">{bookingError}</p>
                )}
                <button
                  type="submit"
                  disabled={bookingLoading || nights <= 0}
                  className={`w-full py-3 rounded-lg text-white font-semibold transition
                    ${bookingLoading || nights <= 0
                      ? 'bg-indigo-300 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700'}
                  `}
                >
                  {bookingLoading ? 'Processing…' : 'Book Now'}
                </button>
              </form>

              {/* Safe booking note */}
              <p className="text-xs text-gray-500 mt-3 text-center">
                You’ll be redirected to a secure Stripe checkout.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
