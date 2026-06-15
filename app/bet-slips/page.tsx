import CrudPage from '../../components/CrudPage';

const companies = [
  { label: 'Betika', value: 'Betika' },
  { label: 'BetPawa', value: 'BetPawa' },
  { label: '1xBet', value: '1xBet' },
  { label: 'MelBet', value: 'MelBet' },
  { label: 'PremierBet', value: 'PremierBet' },
  { label: 'SportyBet', value: 'SportyBet' },
  { label: 'Bet365', value: 'Bet365' },
  { label: 'Other', value: 'Other' },
];

const statuses = [
  { label: 'Pending', value: 'pending' },
  { label: 'Won', value: 'won' },
  { label: 'Lost', value: 'lost' },
];

export default function Page() {
  return <CrudPage
    title="Bet Slips"
    subtitle="Create simple booking-code slips for users to copy into their betting company."
    table="bet_slips"
    columns={['id', 'booking_code', 'betting_company', 'odds', 'is_paid', 'status', 'slip_date', 'created_at']}
    fields={[
      { name: 'booking_code', required: true, placeholder: 'Example: ABC123XYZ' },
      { name: 'betting_company', required: true, options: companies },
      { name: 'odds', type: 'number', required: true, defaultValue: 1.00 },
      { name: 'is_paid', type: 'checkbox', defaultValue: true },
      { name: 'status', defaultValue: 'pending', options: statuses },
      { name: 'slip_date', type: 'date', defaultValue: 'today' },
    ]}
  />;
}
