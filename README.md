# Appointment Booking System

A complete booking flow for a fictional beauty studio ("Glow Studio"), built as a portfolio piece by **Ahmad Nasir Sadiq** of [MercuReal Tech Solutions](https://mercurealtechsolutions.gt.tc).

Clinics, salons, consultants, and studios all need the same thing: let a customer pick a service, choose a time, and hold the slot — without phone tag. This is that flow, end to end.

## What's inside

- **Service picker** — six services with duration and naira pricing
- **Staff selection** — first available, or a named specialist
- **Date & time slots** — next 14 days (closed Sundays), with unavailable slots shown struck-through
- **Details form** — name and phone/WhatsApp number, no account needed
- **Confirmation** — booking reference and a summary card
- **My bookings** — saved in `localStorage`, with cancellation; your own bookings block those slots on return visits
- Progress indicator, responsive layout, dark-mode aware, respects `prefers-reduced-motion`

## How it works

There is no backend in this demo: "already booked" slots are generated deterministically from the date, time, and staff member, and your bookings persist in `localStorage`. In production, the same UI would call an API — the slot-checking and booking functions in `src/App.tsx` are the exact seams where those calls would go, and a WhatsApp/SMS reminder would fire from the confirmation step.

## Tech

React 19 · TypeScript · Vite · Tailwind CSS 4

## Run it

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Contact

Want online booking for your business? Email **sadiqahmadnasir7@gmail.com** or message on [WhatsApp](https://wa.me/2347083947529).
