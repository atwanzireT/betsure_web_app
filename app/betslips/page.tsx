import AdminLayout from '../AdminLayout'; import DataTable from '../DataTable';
export default function Page(){return <AdminLayout title="Bet Slips"><DataTable table="bet_slips" title="Bet Slip" fields={[{name:'title',label:'Title',required:true},{name:'total_odds',label:'Total Odds',type:'number'},{name:'analysis_by',label:'Analysis By'},{name:'status',label:'Status'}]}/></AdminLayout>}
