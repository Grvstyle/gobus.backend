const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');

const User = require('../models/User');
const nodemailer = require('nodemailer');

// Create a booking
router.post('/', async (req, res) => {
  try {
    const booking = new Booking(req.body);
    await booking.save();

    // Send confirmation email - SIMPLIFIED VERSION
    const recipientEmail = req.body.customerEmail;
    const recipientName = req.body.customerName;

    if (!recipientEmail) {
      console.log('⚠️ No customer email provided, skipping email');
    } else {

      try {
        // Get bus details for email
        const bus = await require('../models/Bus').findById(req.body.bus);

        if (!bus) {
          console.log('⚠️ Bus not found, skipping email');
        } else {
          const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
              user: 'bookinggobus@gmail.com',
              pass: 'pxkqkyixdnaqsoxh'
            }
          });

          await transporter.verify();

          const mailOptions = {
            from: 'GoBus Station <bookinggobus@gmail.com>',
            to: recipientEmail,
            subject: '🎫 Your GoBus Ticket Confirmation',
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
                <div style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                  <h1 style="color: white; margin: 0; font-size: 28px;">🚌 GoBus Station</h1>
                  <p style="color: #e0e7ff; margin: 10px 0 0 0; font-size: 16px;">Booking Confirmed!</p>
                </div>
                
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                  <p style="font-size: 16px; color: #374151; margin-bottom: 20px;">Dear <strong>${recipientName}</strong>,</p>
                  <p style="font-size: 14px; color: #6b7280; margin-bottom: 25px;">Your bus ticket has been successfully booked! Here are your journey details:</p>
                  
                  <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
                    <h2 style="color: #2563eb; margin: 0 0 15px 0; font-size: 20px;">${bus.name}</h2>
                    <p style="margin: 5px 0; color: #6b7280;"><strong>Bus Number:</strong> ${bus.busNumber}</p>
                    <p style="margin: 5px 0; color: #6b7280;"><strong>Type:</strong> ${bus.type}</p>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 20px;">
                      <div>
                        <p style="color: #9ca3af; font-size: 12px; margin: 0;">DEPARTURE</p>
                        <p style="color: #111827; font-weight: bold; margin: 5px 0;">${bus.departureTime}</p>
                        <p style="color: #6b7280; margin: 0;">${bus.origin}</p>
                      </div>
                      <div style="text-align: right;">
                        <p style="color: #9ca3af; font-size: 12px; margin: 0;">ARRIVAL</p>
                        <p style="color: #111827; font-weight: bold; margin: 5px 0;">${bus.arrivalTime}</p>
                        <p style="color: #6b7280; margin: 0;">${bus.destination}</p>
                      </div>
                    </div>
                  </div>

                  <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px;">
                    <tr style="border-bottom: 1px solid #e5e7eb;">
                      <td style="padding: 12px 0; color: #6b7280;">Booking ID</td>
                      <td style="padding: 12px 0; text-align: right; color: #111827; font-family: monospace;">${booking._id}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #e5e7eb;">
                      <td style="padding: 12px 0; color: #6b7280;">Travel Date</td>
                      <td style="padding: 12px 0; text-align: right; color: #111827;">${req.body.date}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #e5e7eb;">
                      <td style="padding: 12px 0; color: #6b7280;">Passenger</td>
                      <td style="padding: 12px 0; text-align: right; color: #111827;">${recipientName} (${req.body.customerGender})</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #e5e7eb;">
                      <td style="padding: 12px 0; color: #6b7280;">Seats</td>
                      <td style="padding: 12px 0; text-align: right; color: #111827; font-weight: bold;">${req.body.seats.join(', ')}</td>
                    </tr>
                    <tr>
                      <td style="padding: 12px 0; color: #6b7280; font-weight: bold;">Total Amount</td>
                      <td style="padding: 12px 0; text-align: right; color: #2563eb; font-weight: bold; font-size: 18px;">₹${req.body.totalAmount}</td>
                    </tr>
                  </table>

                  <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
                    <p style="margin: 0; color: #92400e; font-size: 14px;">
                      <strong>Important:</strong> Please show this email to the bus conductor at the time of boarding.
                    </p>
                  </div>

                  <p style="text-align: center; color: #9ca3af; font-size: 14px; margin: 0;">
                    Have a safe and pleasant journey! 🚌
                  </p>
                </div>
                
                <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
                  <p style="margin: 0;">&copy; 2025 GoBus Station. All rights reserved.</p>
                </div>
              </div>
            `
          };

          const info = await transporter.sendMail(mailOptions);
        }
      } catch (emailError) {
        console.error('Error:', emailError.message);
      }
    }

    res.status(201).json(booking);
  } catch (error) {
    console.error('❌ Booking creation failed:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get bookings by user ID
router.get('/user/:userId', async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.params.userId })
      .populate('bus')
      .populate('user')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cancel a booking
router.put('/:id/cancel', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    booking.status = 'Cancelled';
    await booking.save();

    res.json(booking);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all bookings (with optional filters)
router.get('/', async (req, res) => {
  try {
    const { bus, date } = req.query;
    let query = {};

    if (bus) query.bus = bus;
    if (date) {
      // Match bookings for the specific date
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.date = { $gte: startOfDay, $lte: endOfDay };
    }

    const bookings = await Booking.find(query)
      .populate('user')
      .populate('bus')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
