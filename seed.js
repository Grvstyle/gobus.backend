const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Bus = require('./models/Bus');
const Route = require('./models/Route');
const Booking = require('./models/Booking');
const Feedback = require('./models/Feedback');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

dotenv.config();

const seedData = async () => {
    try {
        console.log('Clearing existing data...');
        await Bus.deleteMany({});
        await Route.deleteMany({});
        await Booking.deleteMany({});

        console.log('Creating Routes...');
        const routes = await Route.create([
            {
                origin: 'Mumbai',
                destination: 'Pune',
                originLat: 19.0760,
                originLng: 72.8777,
                destLat: 18.5204,
                destLng: 73.8567,
                distance: 150,
                fare: 450,
                duration: '3h 15m',
                stops: ['Dadar', 'Vashi', 'Lonavala']
            },
            {
                origin: 'Pune',
                destination: 'Mumbai',
                originLat: 18.5204,
                originLng: 73.8567,
                destLat: 19.0760,
                destLng: 72.8777,
                distance: 150,
                fare: 450,
                duration: '3h 00m',
                stops: ['Lonavala', 'Vashi', 'Dadar']
            },
            {
                origin: 'Pune',
                destination: 'Nashik',
                originLat: 18.5204,
                originLng: 73.8567,
                destLat: 19.9975,
                destLng: 73.7898,
                distance: 210,
                fare: 550,
                duration: '4h 30m',
                stops: ['Narayangaon', 'Sangamner', 'Sinnar']
            },
            {
                origin: 'Mumbai',
                destination: 'Goa',
                originLat: 19.0760,
                originLng: 72.8777,
                destLat: 15.4909,
                destLng: 73.8278,
                distance: 590,
                fare: 1200,
                duration: '12h 00m',
                stops: ['Panvel', 'Chiplun', 'Ratnagiri', 'Kankavli']
            },
            {
                origin: 'Pune',
                destination: 'Aurangabad',
                originLat: 18.5204,
                originLng: 73.8567,
                destLat: 19.8762,
                destLng: 75.3433,
                distance: 235,
                fare: 600,
                duration: '5h 00m',
                stops: ['Ahmednagar', 'Nevasa']
            },
            {
                origin: 'Pune',
                destination: 'Bangalore',
                originLat: 18.5204,
                originLng: 73.8567,
                destLat: 12.9716,
                destLng: 77.5946,
                distance: 840,
                fare: 1500,
                duration: '14h 00m',
                stops: ['Satara', 'Kolhapur', 'Belgaum', 'Hubli']
            }
        ]);

        console.log('Creating Buses with dynamic times and positions...');

        // Helper function to generate time string
        const generateTime = (hour, minute = 0) => {
            const period = hour >= 12 ? 'PM' : 'AM';
            const displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
            return `${displayHour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')} ${period}`;
        };

        // Helper function to parse time string to minutes since midnight
        const parseTimeToMinutes = (timeStr) => {
            const [time, period] = timeStr.split(' ');
            let [hours, minutes] = time.split(':').map(Number);
            if (period === 'PM' && hours !== 12) hours += 12;
            if (period === 'AM' && hours === 12) hours = 0;
            return hours * 60 + minutes;
        };

        // Helper function to calculate bus position based on current time
        const calculateBusPosition = (route, departureTime, arrivalTime) => {
            const now = new Date();
            const currentMinutes = now.getHours() * 60 + now.getMinutes();

            const depMinutes = parseTimeToMinutes(departureTime);
            const arrMinutes = parseTimeToMinutes(arrivalTime);

            // Handle overnight trips
            let tripDuration = arrMinutes - depMinutes;
            if (tripDuration < 0) tripDuration += 24 * 60; // Add 24 hours

            let elapsedMinutes = currentMinutes - depMinutes;
            if (elapsedMinutes < 0) elapsedMinutes += 24 * 60;

            // Determine bus state
            if (elapsedMinutes < 0 || elapsedMinutes > tripDuration) {
                // Bus hasn't departed yet or already arrived - at origin
                return {
                    lat: route.originLat,
                    lng: route.originLng,
                    currentLocation: route.origin,
                    distanceRemaining: 0,
                    estimatedArrival: ''
                };
            }

            // Bus is in transit
            const progress = elapsedMinutes / tripDuration;
            const lat = route.originLat + (route.destLat - route.originLat) * progress;
            const lng = route.originLng + (route.destLng - route.originLng) * progress;

            const distanceRemaining = Math.round(route.distance * (1 - progress));
            const minutesRemaining = Math.round(tripDuration - elapsedMinutes);
            const etaHours = Math.floor(minutesRemaining / 60);
            const etaMinutes = minutesRemaining % 60;
            const estimatedArrival = etaHours > 0
                ? `${etaHours}h ${etaMinutes}m`
                : `${etaMinutes}m`;

            return {
                lat,
                lng,
                currentLocation: `En route to ${route.destination} - ${distanceRemaining}km remaining`,
                distanceRemaining,
                estimatedArrival
            };
        };

        // Generate unique times for each bus (spread throughout the day)
        const busConfigs = [
            { hour: 6, duration: 3.25, name: 'Pune Express', type: 'AC', capacity: 50, routeIdx: 0, seatType: 'Seater', busNumber: 'MH-12-AB-1234' },
            { hour: 17, duration: 3.25, name: 'Mumbai-Pune Intercity', type: 'AC', capacity: 45, routeIdx: 1, seatType: 'Seater', busNumber: 'MH-15-ZZ-4321' },
            { hour: 7, duration: 4.5, name: 'Nashik Connector', type: 'AC', capacity: 40, routeIdx: 2, seatType: 'Seater', busNumber: 'MH-15-ZZ-4322' },
            { hour: 21, duration: 12, name: 'Konkan King', type: 'AC', capacity: 36, routeIdx: 3, seatType: 'Seater', busNumber: 'MH-02-GO-1111' },
            { hour: 10, duration: 5, name: 'Aurangabad Jan Shivneri', type: 'Non-AC', capacity: 50, routeIdx: 4, seatType: 'Seater', busNumber: 'MH-20-AU-2222' },
            { hour: 18, duration: 14, name: 'Bangalore Sleeper', type: 'AC', capacity: 30, routeIdx: 5, seatType: 'Sleeper', busNumber: 'KA-01-BL-3333' }
        ];

        const busData = busConfigs.map((config) => {
            const route = routes[config.routeIdx];
            const departureTime = generateTime(config.hour);
            const arrivalHour = config.hour + Math.floor(config.duration);
            const arrivalMinute = Math.round((config.duration % 1) * 60);
            const arrivalTime = generateTime(arrivalHour % 24, arrivalMinute);

            const position = calculateBusPosition(route, departureTime, arrivalTime);

            return {
                busNumber: config.busNumber,
                name: config.name,
                type: config.type,
                capacity: config.capacity,
                origin: route.origin,
                destination: route.destination,
                route: route._id,
                status: 'Active',
                seatType: config.seatType,
                lat: position.lat,
                lng: position.lng,
                currentLocation: position.currentLocation,
                distanceRemaining: position.distanceRemaining,
                estimatedArrival: position.estimatedArrival,
                departureTime,
                arrivalTime
            };
        });

        await Bus.insertMany(busData);

        console.log('Creating Feedback...');
        await Feedback.deleteMany({});
        await Feedback.create([
            {
                name: 'Rahul Sharma',
                email: 'rahul.sharma@example.com',
                subject: 'Great Service',
                message: 'I really enjoyed my trip from Pune to Mumbai. The bus was clean and on time.',
                date: new Date('2023-10-25')
            },
            {
                name: 'Priya Patel',
                email: 'priya.p@example.com',
                subject: 'AC Issue',
                message: 'The AC in the bus was not cooling properly. Please check.',
                date: new Date('2023-10-26')
            },
            {
                name: 'Amit Kumar',
                email: 'amit.k@example.com',
                subject: 'Booking Experience',
                message: 'The website is very user-friendly. Booking tickets was a breeze!',
                date: new Date('2023-10-27')
            },
            {
                name: 'Sneha Gupta',
                email: 'sneha.g@example.com',
                subject: 'Late Arrival',
                message: 'My bus to Nashik arrived 30 minutes late. Hope this improves.',
                date: new Date('2023-10-28')
            }
        ]);

        console.log('Creating Users...');
        await User.deleteMany({});
        const hashedPassword = await bcrypt.hash('password123', 10);

        await User.create([
            {
                name: 'Admin User',
                email: 'admin@gobus.com',
                password: hashedPassword,
                role: 'admin'
            },
            {
                name: 'Demo User',
                email: 'user@gobus.com',
                password: hashedPassword,
                role: 'user'
            }
        ]);

        console.log('Data seeded successfully!');
    } catch (err) {
        console.error('Seeding error:', err);
    }
};

module.exports = seedData;
