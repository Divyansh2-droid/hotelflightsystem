import type { NextApiRequest, NextApiResponse } from 'next';
import axios from 'axios';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { from, to, date } = req.query;

  if (!from || !to || !date) {
    return res.status(400).json({ error: 'Missing required query parameters' });
  }

  // --- Mock flight data setup ---
  const airlines = ['Air India', 'IndiGo', 'SpiceJet', 'Vistara', 'GoAir', 'Emirates', 'Qatar Airways', 'British Airways'];
  const flightNumbers = ['AI101', '6E205', 'SG307', 'UK401', 'G809', 'EK505', 'QR303', 'BA110'];
  const generateMockFlights = () => Array.from({ length: 20 }, (_, i) => {
    const airline = airlines[i % airlines.length];
    const flightNumber = flightNumbers[i % flightNumbers.length];
    const departureHour = 6 + i;
    const durationHours = 2 + Math.floor(Math.random() * 5);
    const arrivalHour = departureHour + durationHours;
    const price = 2000 + Math.floor(Math.random() * 13000);

    return {
      airline: { name: airline },
      flight: { iata: flightNumber },
      departure: { airport: from, iata: from, scheduled: `${date}T${departureHour.toString().padStart(2, '0')}:00:00` },
      arrival: { airport: to, iata: to, scheduled: `${date}T${arrivalHour.toString().padStart(2, '0')}:00:00` },
      duration: `${durationHours}h 0m`,
      price: price,
    };
  });

  try {
    // --- Fetch real flights from AviationStack ---
    const response = await axios.get('http://api.aviationstack.com/v1/flights', {
      params: {
        access_key: process.env.AVIATIONSTACK_API_KEY,
        dep_iata: from,
        arr_iata: to,
        flight_date: date,
      },
    });

    if (response.data?.data && response.data.data.length > 0) {
      // Map API response to the same structure as mock data (for consistency)
      const flights = response.data.data.map((f: any) => ({
        airline: { name: f.airline?.name || 'Unknown Airline' },
        flight: { iata: f.flight?.iata || 'NA' },
        departure: { airport: f.departure?.airport || from, iata: f.departure?.iata || from, scheduled: f.departure?.scheduled },
        arrival: { airport: f.arrival?.airport || to, iata: f.arrival?.iata || to, scheduled: f.arrival?.scheduled },
        duration: f.flight_time ? `${Math.floor(f.flight_time / 60)}h ${f.flight_time % 60}m` : undefined,
        price: 2000 + Math.floor(Math.random() * 13000), // Random price as API doesn't provide price
      }));
      return res.status(200).json({ data: flights });
    } else {
      // If API returns no flights, fallback to mock data
      return res.status(200).json({ data: generateMockFlights() });
    }
  } catch (error) {
    console.error(error.response?.data || error.message);
    // On error, fallback to mock flights
    return res.status(200).json({ data: generateMockFlights() });
  }
}
