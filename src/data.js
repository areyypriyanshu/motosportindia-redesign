// Sample/demo listings only. Prices are intentionally NOT stored or shown:
// every enquiry goes to the owner on WhatsApp, who confirms availability and price.
const img = (id) => `https://images.unsplash.com/${id}?w=1200&q=80&auto=format&fit=crop`

export const PHONE_DISPLAY = '98202 89008'
export const PHONE_TEL = 'tel:+919820289008'
export const WHATSAPP_NUMBER = '919820289008'

export const waLink = (message) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

export const SERVICES = [
  { name: 'Auto Repair', text: 'General repairs and honest diagnosis. Tell us the problem, we check it in front of you and explain the work before starting.', image: img('photo-1487754180451-c456f719a1fc') },
  { name: 'Oil Change & Service', text: 'Engine oil, filters and routine servicing to keep the car running smooth between bigger jobs.', image: img('photo-1486262715619-67b85e0b08d3') },
  { name: 'Check-Engine Diagnosis', text: 'Warning light on? We scan, find the fault and tell you plainly what needs fixing and what can wait.', image: img('photo-1511919884226-fd3cad34687c') },
  { name: 'New Tyres', text: 'New tyres with fitting. Worn tread is a safety issue, especially in the rains. Ask us what suits your car and running.', image: img('photo-1578844251758-2f71da64c96f') },
  { name: 'Car Modification', text: 'Design and modification work for owners who want their car to stand out. See the modified cars we have worked on.', image: img('photo-1503376780353-7e6692767b70') },
  { name: 'Accessories', text: 'Car covers, steering wheel covers, sunshades, wind deflectors and more, fitted at the workshop.', image: img('photo-1449965408869-eaa3f722e40d') },
]

export const PARTS = [
  { id: 'p1', name: 'Headlamp Assembly (Right)', category: 'Lights', fitment: 'Maruti Swift 2018-2022', condition: 'Used, tested working', image: img('photo-1542362567-b07e54358753') },
  { id: 'p2', name: 'Alloy Wheel Set of 4, 15 inch', category: 'Wheels & Tyres', fitment: 'Hyundai i20 / Baleno', condition: 'Used, no bends', image: img('photo-1578844251758-2f71da64c96f') },
  { id: 'p3', name: 'Side Mirror with Indicator (Left)', category: 'Body Parts', fitment: 'Honda City 2014-2019', condition: 'Used, glass intact', image: img('photo-1553440569-bcc63803a83d') },
  { id: 'p4', name: 'Front Bumper', category: 'Body Parts', fitment: 'Maruti Baleno 2016-2021', condition: 'Used, minor scratches', image: img('photo-1552519507-da3b142c6e3d') },
  { id: 'p5', name: 'Alternator', category: 'Engine & Electrical', fitment: 'Tata Nexon Petrol', condition: 'Used, bench-tested', image: img('photo-1486262715619-67b85e0b08d3') },
  { id: 'p6', name: 'AC Compressor', category: 'Engine & Electrical', fitment: 'Hyundai Creta 2015-2019', condition: 'Used, cooling checked', image: img('photo-1487754180451-c456f719a1fc') },
  { id: 'p7', name: 'Tail Lamp Set', category: 'Lights', fitment: 'Maruti Swift Dzire', condition: 'Used, no cracks', image: img('photo-1583121274602-3e2820c69888') },
  { id: 'p8', name: 'Seat Set, Front Pair', category: 'Interior', fitment: 'Mahindra Scorpio', condition: 'Used, fabric cleaned', image: img('photo-1511919884226-fd3cad34687c') },
  { id: 'p9', name: 'Steering Wheel with Airbag Cover', category: 'Interior', fitment: 'Hyundai i20 Elite', condition: 'Used, switches working', image: img('photo-1449965408869-eaa3f722e40d') },
]

export const CARS = [
  { id: 'c1', name: 'Maruti Swift VDi', year: 2017, fuel: 'Diesel', body: 'Hatchback', km: '82,000 km', note: 'Single owner, service record at workshop', image: img('photo-1542362567-b07e54358753') },
  { id: 'c2', name: 'Hyundai Creta SX', year: 2019, fuel: 'Petrol', body: 'SUV', km: '61,500 km', note: 'Automatic, new tyres', image: img('photo-1533473359331-0135ef1b58bf') },
  { id: 'c3', name: 'Honda City VX', year: 2016, fuel: 'Petrol', body: 'Sedan', km: '74,200 km', note: 'Well maintained, non-accidental', image: img('photo-1553440569-bcc63803a83d') },
  { id: 'c4', name: 'Mahindra Scorpio S10', year: 2018, fuel: 'Diesel', body: 'SUV', km: '96,000 km', note: '7-seater, ready for long drives', image: img('photo-1568605117036-5fe5e7bab0b7') },
  { id: 'c5', name: 'Maruti Baleno Alpha', year: 2020, fuel: 'Petrol', body: 'Hatchback', km: '45,800 km', note: 'Top variant, company serviced', image: img('photo-1580273916550-e323be2ae537') },
  { id: 'c6', name: 'Tata Nexon XM', year: 2021, fuel: 'Petrol', body: 'SUV', km: '38,400 km', note: 'Low running, insurance valid', image: img('photo-1605559424843-9e4c228bf1c2') },
]

export const GALLERY = [
  img('photo-1492144534655-ae79c964c9d7'),
  img('photo-1503376780353-7e6692767b70'),
  img('photo-1494976388531-d1058494cdd8'),
  img('photo-1502877338535-766e1452684a'),
]
