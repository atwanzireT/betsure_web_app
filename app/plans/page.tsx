import CrudPage from '../../components/CrudPage';
export default function Page(){return <CrudPage title="Plans" subtitle="Subscription plans." table="subscription_plans" columns={['id','name','amount_ugx','duration_days','created_at']} fields={[{name:'name'},{name:'amount_ugx',type:'number'},{name:'duration_days',type:'number'}]}/>}
