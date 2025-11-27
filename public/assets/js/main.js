// Simple client-side script to fetch buses and handle booking via Stripe Checkout (server-side creates session)
async function fetchBuses() {
  const res = await fetch('/api/buses');
  const buses = await res.json();
  // populate quick timetable
  const qt = document.getElementById('quick-timetable');
  if (qt) {
    qt.innerHTML = buses.slice(0,5).map(b => `<div><strong>${b.bus_number}</strong> ${b.route} - ${b.departure_time} - ₹${b.fare}</div>`).join('');
  }
  // populate full timetable table
  const tbody = document.querySelector('#timetable tbody');
  if (tbody) {
    tbody.innerHTML = buses.map(b => `<tr><td>${b.bus_number}</td><td>${b.route}</td><td>${b.type}</td><td>${b.departure_time}</td><td>${b.fare}</td></tr>`).join('');
  }
  // populate booking select
  const sel = document.getElementById('bus');
  if (sel) {
    sel.innerHTML = buses.map(b=>`<option value="${b.id}" data-fare="${b.fare}">${b.bus_number} — ${b.route} — ₹${b.fare}</option>`).join('');
    // if amount input exists, set default amount to fare of first bus
    const amt = document.getElementById('amount');
    if (amt && sel.options.length) amt.value = sel.options[0].dataset.fare;
    sel.addEventListener('change', ()=> {
      const opt = sel.options[sel.selectedIndex];
      if (opt && amt) amt.value = opt.dataset.fare;
    })
  }
}

document.addEventListener('DOMContentLoaded', ()=> {
  fetchBuses();

  const form = document.getElementById('booking-form');
  if (form) {
    form.addEventListener('submit', async (e)=> {
      e.preventDefault();
      const data = {
        bus_id: form.bus.value,
        passenger_name: form.name.value,
        passenger_email: form.email.value,
        seat_number: form.seat.value,
        amount: parseFloat(form.amount.value)
      };
      try {
        const res = await fetch('/api/bookings/create-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        const json = await res.json();
        if (json.url) {
          // redirect to Stripe Checkout page
          window.location = json.url;
        } else {
          document.getElementById('msg').innerText = json.error || 'Unexpected response';
        }
      } catch(err) {
        document.getElementById('msg').innerText = 'Booking failed';
        console.error(err);
      }
    });
  }
});
