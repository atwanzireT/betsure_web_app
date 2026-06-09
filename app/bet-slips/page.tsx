import DataPage from '@/components/DataPage';
export default function Page(){return <DataPage title="Bet Slips" table="bet_slips" fields={[
{name:'title',label:'Title',required:true},{name:'category_id',label:'Category',type:'number'},{name:'total_odds',label:'Total Odds',type:'number'},{name:'analysis_by',label:'Analysis By'},{name:'is_paid',label:'Paid'},{name:'status',label:'Status'},{name:'slip_date',label:'Slip Date'}
]}/>}
